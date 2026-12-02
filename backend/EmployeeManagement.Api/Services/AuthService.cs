using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Exceptions;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services;

public class AuthService(AppDbContext context, JwtTokenService tokens, ILogger<AuthService> logger) : IAuthService
{
    public async Task<LoginResponseDto> LoginAsync(LoginRequestDto request)
    {
        var email = DtoMappings.NormalizeEmail(request.Email);
        var user = await context.Users.FirstOrDefaultAsync(u => u.Email == email);

        // Always run a hash check. If we returned immediately for an unknown email,
        // an attacker could tell "no such email" from "wrong password" by timing the response.
        var passwordMatches = user is null
            ? RunDummyCheck(request.Password)
            : PasswordHasher.Verify(request.Password, user.PasswordHash);

        if (user is null || !passwordMatches)
        {
            logger.LogWarning("Failed login attempt.");
            throw new UnauthorizedException("Invalid email or password.");
        }

        if (!user.IsActive)
        {
            logger.LogWarning("Login rejected because the account is inactive.");
            throw new ForbiddenException("This account is inactive. Please contact your administrator.");
        }

        var (token, expiresAt) = tokens.CreateToken(user);
        return new LoginResponseDto
        {
            AccessToken = token,
            ExpiresAt = expiresAt,
            User = user.ToCurrentUser()
        };
    }

    public async Task ChangePasswordAsync(int userId, ChangePasswordDto request)
    {
        var user = await context.Users.FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw new UnauthorizedException("Your session is no longer valid. Please log in again.");

        if (!PasswordHasher.Verify(request.CurrentPassword, user.PasswordHash))
        {
            throw new BadRequestException("The current password is incorrect.");
        }

        if (request.CurrentPassword == request.NewPassword)
        {
            throw new BadRequestException("New password must be different from the current password.");
        }

        user.PasswordHash = PasswordHasher.Hash(request.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;
        await context.SaveChangesAsync();
    }

    public async Task<CurrentUserDto> GetCurrentUserAsync(int userId)
    {
        var user = await context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw new UnauthorizedException("Your session is no longer valid. Please log in again.");

        return user.ToCurrentUser();
    }

    private static bool RunDummyCheck(string password)
    {
        PasswordHasher.VerifyDummy(password);
        return false;
    }
}
