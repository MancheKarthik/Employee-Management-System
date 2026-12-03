using System.Text;
using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Middleware;
using EmployeeManagement.Api.Security;
using EmployeeManagement.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// ---------- 1. Register services (dependency injection) ----------

// Database: read the connection string from appsettings.json (or user-secrets / environment variables).
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Connection string 'DefaultConnection' was not found in configuration.");

builder.Services.AddDbContext<AppDbContext>(options => options.UseSqlServer(connectionString));

// "Scoped" = one instance per HTTP request, which matches the DbContext lifetime.
builder.Services.AddScoped<IEmployeeService, EmployeeService>();
builder.Services.AddScoped<IDepartmentService, DepartmentService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IUserAccountService, UserAccountService>();
builder.Services.AddScoped<IEmployeeProfileService, EmployeeProfileService>();

var jwtSettings = BuildJwtSettings(builder.Configuration);
builder.Services.AddSingleton(jwtSettings);
builder.Services.AddSingleton<JwtTokenService>();

// JWT Bearer: the API accepts the token from the Authorization header (Swagger, scripts)
// or from the HttpOnly cookie set for the React app.
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings.Issuer,
            ValidAudience = jwtSettings.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings.Key)),
            ClockSkew = TimeSpan.FromSeconds(30),
            RoleClaimType = "role",
            NameClaimType = "sub"
        };

        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var authorization = context.Request.Headers.Authorization.ToString();
                if (string.IsNullOrEmpty(authorization)
                    && context.Request.Cookies.TryGetValue(AuthCookies.AccessToken, out var cookieToken))
                {
                    context.Token = cookieToken;
                }

                return Task.CompletedTask;
            },
            OnChallenge = async context =>
            {
                context.HandleResponse();
                if (context.Response.HasStarted)
                {
                    return;
                }

                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                await context.Response.WriteAsJsonAsync(new ProblemDetails
                {
                    Status = StatusCodes.Status401Unauthorized,
                    Title = "Unauthorized",
                    Detail = "You are not logged in, or your session has expired. Please log in again."
                });
            },
            OnForbidden = async context =>
            {
                if (context.Response.HasStarted)
                {
                    return;
                }

                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                await context.Response.WriteAsJsonAsync(new ProblemDetails
                {
                    Status = StatusCodes.Status403Forbidden,
                    Title = "Forbidden",
                    Detail = "You do not have permission to perform this action."
                });
            }
        };
    });

// Every endpoint requires a logged-in user unless it is marked [AllowAnonymous].
builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder()
        .RequireAuthenticatedUser()
        .Build());

builder.Services.AddControllers();

// Builds the OpenAPI document (/openapi/v1.json) that Swagger UI displays.
builder.Services.AddOpenApi();

// Converts unhandled exceptions into clean JSON error responses.
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

// CORS: the browser only lets the React app (a different port) call this API if we allow its origin.
// AllowCredentials is required so the browser will store and send the login cookie.
const string FrontendCorsPolicy = "FrontendCorsPolicy";
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];

builder.Services.AddCors(options =>
{
    options.AddPolicy(FrontendCorsPolicy, policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials());
});

var app = builder.Build();

// ---------- 2. Configure the HTTP request pipeline (order matters) ----------

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/openapi/v1.json", "Employee Management API v1");
        options.RoutePrefix = "swagger";
    });
}
else
{
    // In development the React app talks to the plain http URL, so HTTPS redirection is only used outside development.
    app.UseHttpsRedirection();
}

app.UseDefaultFiles();
app.UseStaticFiles();

app.UseCors(FrontendCorsPolicy);

app.UseAuthentication();
app.UseMiddleware<ActiveUserMiddleware>();
app.UseAuthorization();
app.UseMiddleware<CsrfProtectionMiddleware>();

app.MapControllers();
// Return 404 for unknown API endpoints.
app.MapFallback("/api/{**path}", () => Results.NotFound());

// Serve React for client-side routes.
app.MapFallbackToFile("index.html").AllowAnonymous();

// Development-only. Production never creates a default admin, and the password is never logged.
if (app.Environment.IsDevelopment())
{
    await DevelopmentAdminSeeder.SeedAsync(app);
}

app.Run();

static JwtSettings BuildJwtSettings(IConfiguration configuration)
{
    var settings = new JwtSettings
    {
        Key = configuration["Jwt:Key"] ?? string.Empty,
        Issuer = configuration["Jwt:Issuer"] ?? string.Empty,
        Audience = configuration["Jwt:Audience"] ?? string.Empty,
        ExpiryMinutes = configuration.GetValue("Jwt:ExpiryMinutes", 60)
    };

    // HMAC-SHA256 needs a key of at least 32 bytes. We refuse to start rather than sign tokens with a weak key.
    if (string.IsNullOrWhiteSpace(settings.Key) || Encoding.UTF8.GetByteCount(settings.Key) < 32)
    {
        throw new InvalidOperationException(
            "Jwt:Key is missing or shorter than 32 bytes. In Development run: dotnet user-secrets set \"Jwt:Key\" \"<long random secret>\". In Production set the Jwt__Key environment variable. The key is never written to logs.");
    }

    if (string.IsNullOrWhiteSpace(settings.Issuer) || string.IsNullOrWhiteSpace(settings.Audience))
    {
        throw new InvalidOperationException("Jwt:Issuer and Jwt:Audience must be configured.");
    }

    if (settings.ExpiryMinutes < 1 || settings.ExpiryMinutes > 1440)
    {
        throw new InvalidOperationException("Jwt:ExpiryMinutes must be between 1 and 1440.");
    }

    return settings;
}
