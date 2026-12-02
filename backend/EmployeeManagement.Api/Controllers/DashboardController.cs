using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Api.Controllers;

[ApiController]
[Route("api/dashboard")]
[Produces("application/json")]
[Authorize(Roles = AppRoles.Admin)]
public class DashboardController(IDashboardService dashboardService) : ControllerBase
{
    /// <summary>Gets employee/department totals, per-department counts and recently added employees.</summary>
    [HttpGet]
    [ProducesResponseType<DashboardDto>(StatusCodes.Status200OK)]
    public async Task<ActionResult<DashboardDto>> Get()
    {
        return Ok(await dashboardService.GetDashboardAsync());
    }
}
