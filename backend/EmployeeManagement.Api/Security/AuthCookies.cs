using System.Security.Cryptography;

namespace EmployeeManagement.Api.Security;

/// <summary>
/// The React app keeps the JWT in an HttpOnly cookie so JavaScript cannot read it.
/// A second, readable cookie holds the CSRF token. State-changing requests must send that token back in a header.
/// </summary>
public static class AuthCookies
{
    public const string AccessToken = "access_token";
    public const string CsrfToken = "csrf_token";
    public const string UseCookieHeader = "X-Use-Cookie-Auth";
    public const string CsrfHeader = "X-CSRF-TOKEN";

    public static void Append(HttpResponse response, bool secure, string jwt, DateTime expiresUtc)
    {
        var expires = new DateTimeOffset(DateTime.SpecifyKind(expiresUtc, DateTimeKind.Utc));
        response.Cookies.Append(AccessToken, jwt, Build(httpOnly: true, secure, expires));

        var csrf = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
        response.Cookies.Append(CsrfToken, csrf, Build(httpOnly: false, secure, expires));
    }

    public static void Clear(HttpResponse response, bool secure)
    {
        response.Cookies.Delete(AccessToken, Build(httpOnly: true, secure, DateTimeOffset.UnixEpoch));
        response.Cookies.Delete(CsrfToken, Build(httpOnly: false, secure, DateTimeOffset.UnixEpoch));
    }

    private static CookieOptions Build(bool httpOnly, bool secure, DateTimeOffset expires) => new()
    {
        HttpOnly = httpOnly,
        Secure = secure,
        SameSite = SameSiteMode.Lax,
        Path = "/",
        Expires = expires,
        IsEssential = true
    };
}
