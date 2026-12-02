namespace EmployeeManagement.Api.Security;

/// <summary>
/// JWT settings read from configuration. The signing key is never stored in this source file.
/// </summary>
public class JwtSettings
{
    public string Key { get; set; } = string.Empty;

    public string Issuer { get; set; } = string.Empty;

    public string Audience { get; set; } = string.Empty;

    public int ExpiryMinutes { get; set; }
}
