using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Models;
using EmployeeManagement.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Data;

/// <summary>
/// Creates the first admin only while the app is running in Development,
/// and only when that email does not already exist. The password is read from
/// user-secrets or environment variables and hashed before it is saved.
/// </summary>
public static class DevelopmentAdminSeeder
{
    public static async Task SeedAsync(WebApplication app)
    {
        if (!app.Environment.IsDevelopment())
        {
            return;
        }

        var logger = app.Logger;
        var email = app.Configuration["AdminSeed:Email"];
        var password = app.Configuration["AdminSeed:Password"];

        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
        {
            logger.LogWarning(
                "Development admin account was not created. Set AdminSeed:Email and AdminSeed:Password with dotnet user-secrets. Do not put the password in appsettings.json.");
            return;
        }

        if (password.Length < 8)
        {
            logger.LogWarning("Development admin account was not created because AdminSeed:Password is shorter than 8 characters.");
            return;
        }

        var normalizedEmail = DtoMappings.NormalizeEmail(email);

        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        try
        {
            var exists = await db.Users.AnyAsync(u => u.Email == normalizedEmail);
            if (exists)
            {
                logger.LogInformation(
                    "Development admin seed skipped. A user with email {Email} already exists, so the password and role were left unchanged.",
                    normalizedEmail);
                return;
            }

            var now = DateTime.UtcNow;
            db.Users.Add(new User
            {
                Email = normalizedEmail,
                PasswordHash = PasswordHasher.Hash(password),
                Role = UserRole.Admin,
                EmployeeId = null,
                IsActive = true,
                CreatedAt = now,
                UpdatedAt = now
            });
            await db.SaveChangesAsync();
            logger.LogInformation("Development admin account created for {Email}.", normalizedEmail);
        }
        catch (Exception ex)
        {
            logger.LogError(
                "Development admin seeding failed ({ExceptionType}). If the Users table is missing, run: dotnet ef database update",
                ex.GetType().Name);
            throw new InvalidOperationException(
                "Development admin seeding failed. If the Users table is missing, run 'dotnet ef database update'. The password was not written to this error.");
        }
    }
}
