using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using EmployeeManagement.Api.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Api.Controllers;

/// <summary>
/// The signed-in employee's own profile. The id in the URL is not trusted; the user id comes from the JWT.
/// </summary>
[ApiController]
[Route("api/me")]
[Produces("application/json")]
[Authorize(Roles = AppRoles.Employee)]
public class MyProfileController(IEmployeeProfileService profileService) : ControllerBase
{
    [HttpGet("profile")]
    [ProducesResponseType<EmployeeProfileDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<EmployeeProfileDto>> GetProfile()
    {
        return Ok(await profileService.GetMyProfileAsync(User.GetUserId()));
    }

    [HttpPut("profile")]
    [ProducesResponseType<EmployeeProfileDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<EmployeeProfileDto>> UpdateProfile(EmployeeSelfUpdateDto request)
    {
        return Ok(await profileService.UpdateMyProfileAsync(User.GetUserId(), request));
    }
}
