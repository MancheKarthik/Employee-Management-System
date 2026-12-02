using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using EmployeeManagement.Api.Models;
using EmployeeManagement.Api.Security;
using Microsoft.IdentityModel.Tokens;

namespace EmployeeManagement.Api.Services;

/// <summary>
/// Creates a signed JWT. The token carries the user id, email and role, and it expires.
/// </summary>
public class JwtTokenService(JwtSettings settings)
{
    public (string Token, DateTime ExpiresAt) CreateToken(User user)
    {
        var expires = DateTime.UtcNow.AddMinutes(settings.ExpiryMinutes);
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new("role", user.Role.ToString()),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(settings.Key));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: settings.Issuer,
            audience: settings.Audience,
            claims: claims,
            notBefore: DateTime.UtcNow,
            expires: expires,
            signingCredentials: credentials);

        var handler = new JwtSecurityTokenHandler();
        // Keep the short claim names ("sub", "role") instead of rewriting them to long URI names.
        handler.OutboundClaimTypeMap.Clear();
        return (handler.WriteToken(token), expires);
    }
}
