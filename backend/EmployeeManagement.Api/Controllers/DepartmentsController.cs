using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Api.Controllers;

/// <summary>
/// HTTP endpoints for departments.
/// </summary>
[ApiController]
[Route("api/departments")]
[Produces("application/json")]
[Authorize(Roles = AppRoles.Admin)]
public class DepartmentsController(IDepartmentService departmentService) : ControllerBase
{
    /// <summary>Gets all departments with their employee counts.</summary>
    [HttpGet]
    [ProducesResponseType<List<DepartmentDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<DepartmentDto>>> GetAll()
    {
        return Ok(await departmentService.GetAllAsync());
    }

    /// <summary>Gets one department and the employees assigned to it.</summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType<DepartmentDetailsDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<DepartmentDetailsDto>> GetById(int id)
    {
        return Ok(await departmentService.GetByIdAsync(id));
    }

    /// <summary>Creates a new department.</summary>
    [HttpPost]
    [ProducesResponseType<DepartmentDto>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<DepartmentDto>> Create(DepartmentRequestDto request)
    {
        var created = await departmentService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    /// <summary>Updates a department's name and description.</summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType<DepartmentDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<DepartmentDto>> Update(int id, DepartmentRequestDto request)
    {
        return Ok(await departmentService.UpdateAsync(id, request));
    }

    /// <summary>Deletes a department. Returns 409 Conflict if employees are still assigned to it.</summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int id)
    {
        await departmentService.DeleteAsync(id);
        return NoContent();
    }
}
