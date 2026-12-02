using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Api.Controllers;

[ApiController]
[Route("api/auth")]
[Produces("application/json")]
public class AuthController(IAuthService authService, IWebHostEnvironment environment) : ControllerBase
{
    /// <summary>
    /// Checks the email and password and returns a signed JWT plus safe user details.
    /// The React app also sends X-Use-Cookie-Auth so the token is stored in an HttpOnly cookie.
    /// </summary>
    [AllowAnonymous]
    [HttpPost("login")]
    [ProducesResponseType<LoginResponseDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<LoginResponseDto>> Login(LoginRequestDto request)
    {
        var result = await authService.LoginAsync(request);

        if (Request.Headers.ContainsKey(AuthCookies.UseCookieHeader))
        {
            AuthCookies.Append(Response, secure: !environment.IsDevelopment(), result.AccessToken, result.ExpiresAt);
        }

        return Ok(result);
    }

    /// <summary>Changes the signed-in user's own password. The new hash replaces the old one.</summary>
    [Authorize]
    [HttpPost("change-password")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> ChangePassword(ChangePasswordDto request)
    {
        await authService.ChangePasswordAsync(User.GetUserId(), request);
        return NoContent();
    }

    /// <summary>Returns the person identified by the JWT. No password data is included.</summary>
    [Authorize]
    [HttpGet("me")]
    [ProducesResponseType<CurrentUserDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<CurrentUserDto>> Me()
    {
        return Ok(await authService.GetCurrentUserAsync(User.GetUserId()));
    }

    /// <summary>Expires the login cookie. Anonymous so a dead session can still be cleared.</summary>
    [AllowAnonymous]
    [HttpPost("logout")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public IActionResult Logout()
    {
        AuthCookies.Clear(Response, secure: !environment.IsDevelopment());
        return NoContent();
    }
}
