using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.Exceptions;
using EmployeeManagement.Api.Security;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Middleware;

/// <summary>
/// A JWT stays valid until it expires. This check makes "deactivate account" take effect immediately.
/// </summary>
public class ActiveUserMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context, AppDbContext db)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            if (!context.User.TryGetUserId(out var userId))
            {
                throw new UnauthorizedException("Your session is no longer valid. Please log in again.");
            }

            var isActive = await db.Users
                .AsNoTracking()
                .Where(u => u.Id == userId)
                .Select(u => (bool?)u.IsActive)
                .FirstOrDefaultAsync();

            if (isActive is null)
            {
                throw new UnauthorizedException("Your session is no longer valid. Please log in again.");
            }

            if (isActive == false)
            {
                throw new ForbiddenException("This account is inactive. Please contact your administrator.");
            }
        }

        await next(context);
    }
}
