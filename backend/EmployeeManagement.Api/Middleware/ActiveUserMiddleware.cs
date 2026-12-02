using System.Security.Claims;
using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.Exceptions;
using EmployeeManagement.Api.Security;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Middleware;

/// <summary>
/// A JWT stays valid until it expires. This check makes "deactivate account" take effect immediately.
/// Login and logout stay reachable when the cookie points at a user that no longer exists,
/// so a stale session cannot block signing in again.
/// </summary>
public class ActiveUserMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context, AppDbContext db, IWebHostEnvironment environment)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            var session = await ReadSessionAsync(context, db);
            var isCredentialRequest = IsCredentialRequest(context.Request.Path);

            if (session == SessionState.Missing)
            {
                AuthCookies.Clear(context.Response, secure: !environment.IsDevelopment());
                if (isCredentialRequest)
                {
                    context.User = new ClaimsPrincipal(new ClaimsIdentity());
                }
                else
                {
                    throw new UnauthorizedException("Your session is no longer valid. Please log in again.");
                }
            }
            else if (session == SessionState.Inactive)
            {
                if (isCredentialRequest)
                {
                    context.User = new ClaimsPrincipal(new ClaimsIdentity());
                }
                else
                {
                    throw new ForbiddenException("This account is inactive. Please contact your administrator.");
                }
            }
        }

        await next(context);
    }

    private static bool IsCredentialRequest(PathString path) =>
        path.StartsWithSegments("/api/auth/login") || path.StartsWithSegments("/api/auth/logout");

    private static async Task<SessionState> ReadSessionAsync(HttpContext context, AppDbContext db)
    {
        if (!context.User.TryGetUserId(out var userId))
        {
            return SessionState.Missing;
        }

        var isActive = await db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => (bool?)u.IsActive)
            .FirstOrDefaultAsync();

        if (isActive is null)
        {
            return SessionState.Missing;
        }

        return isActive.Value ? SessionState.Active : SessionState.Inactive;
    }

    private enum SessionState
    {
        Active,
        Inactive,
        Missing
    }
}
