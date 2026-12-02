using System.Security.Cryptography;
using System.Text;
using EmployeeManagement.Api.Exceptions;
using EmployeeManagement.Api.Security;

namespace EmployeeManagement.Api.Middleware;

/// <summary>
/// When the browser authenticates with the cookie, a second secret (the CSRF token) must be sent in a header.
/// Requests that use the Authorization: Bearer header are skipped, because a foreign website cannot set that header.
/// </summary>
public class CsrfProtectionMiddleware(RequestDelegate next)
{
    private static readonly HashSet<string> UnsafeMethods = new(StringComparer.OrdinalIgnoreCase)
    {
        HttpMethods.Post, HttpMethods.Put, HttpMethods.Patch, HttpMethods.Delete
    };

    public async Task InvokeAsync(HttpContext context)
    {
        if (UnsafeMethods.Contains(context.Request.Method)
            && context.User.Identity?.IsAuthenticated == true
            && !HasBearerHeader(context)
            && context.Request.Cookies.ContainsKey(AuthCookies.AccessToken)
            && !context.Request.Path.StartsWithSegments("/api/auth/login"))
        {
            var cookie = context.Request.Cookies[AuthCookies.CsrfToken];
            var header = context.Request.Headers[AuthCookies.CsrfHeader].ToString();
            if (!FixedEquals(cookie, header))
            {
                throw new ForbiddenException("Missing or invalid CSRF token.");
            }
        }

        await next(context);
    }

    private static bool HasBearerHeader(HttpContext context)
    {
        var header = context.Request.Headers.Authorization.ToString();
        return header.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase);
    }

    private static bool FixedEquals(string? left, string? right)
    {
        if (string.IsNullOrEmpty(left) || string.IsNullOrEmpty(right))
        {
            return false;
        }

        var leftBytes = Encoding.UTF8.GetBytes(left);
        var rightBytes = Encoding.UTF8.GetBytes(right);
        return leftBytes.Length == rightBytes.Length
            && CryptographicOperations.FixedTimeEquals(leftBytes, rightBytes);
    }
}
