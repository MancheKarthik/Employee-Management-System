using EmployeeManagement.Api.Exceptions;

namespace EmployeeManagement.Api.Security;

/// <summary>
/// Reads the user id that was placed in the JWT when the person logged in.
/// The employee profile is then loaded from the database, not from an id sent by the browser.
/// </summary>
public static class ClaimsPrincipalExtensions
{
    public static bool TryGetUserId(this System.Security.Claims.ClaimsPrincipal user, out int userId)
    {
        userId = 0;
        var value = user.FindFirst("sub")?.Value;
        return int.TryParse(value, out userId);
    }

    public static int GetUserId(this System.Security.Claims.ClaimsPrincipal user)
    {
        if (!user.TryGetUserId(out var userId))
        {
            throw new UnauthorizedException("Your session is no longer valid. Please log in again.");
        }

        return userId;
    }
}
