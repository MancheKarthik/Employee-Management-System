using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using EmployeeManagement.Api.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Api.Controllers;

/// <summary>
/// Admin-only account management. There is no public registration endpoint.
/// </summary>
[ApiController]
[Route("api/users")]
[Produces("application/json")]
[Authorize(Roles = AppRoles.Admin)]
public class UsersController(IUserAccountService userAccountService) : ControllerBase
{
    /// <summary>Creates an Employee login for an existing employee. The role is always Employee.</summary>
    [HttpPost("create-employee-account")]
    [ProducesResponseType<UserAccountDto>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<UserAccountDto>> CreateEmployeeAccount(CreateEmployeeAccountDto request)
    {
        var created = await userAccountService.CreateEmployeeAccountAsync(request);
        return Created($"/api/users/{created.Id}", created);
    }

    /// <summary>Activates or deactivates a login. This does not change the person's employment status.</summary>
    [HttpPatch("{id:int}/status")]
    [ProducesResponseType<UserAccountDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<UserAccountDto>> SetStatus(int id, SetAccountStatusDto request)
    {
        var updated = await userAccountService.SetActiveAsync(id, request.IsActive!.Value, User.GetUserId());
        return Ok(updated);
    }
}
