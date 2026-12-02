using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Api.Controllers;

/// <summary>
/// HTTP endpoints for employees. [ApiController] automatically returns 400 when the request body is invalid.
/// Errors such as "not found" are thrown by the service and turned into responses by GlobalExceptionHandler.
/// </summary>
[ApiController]
[Route("api/employees")]
[Produces("application/json")]
[Authorize(Roles = AppRoles.Admin)]
public class EmployeesController(IEmployeeService employeeService) : ControllerBase
{
    /// <summary>Gets all employees, optionally filtered by name/email, department and status.</summary>
    [HttpGet]
    [ProducesResponseType<List<EmployeeDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<EmployeeDto>>> GetAll([FromQuery] EmployeeQueryParameters parameters)
    {
        return Ok(await employeeService.GetAllAsync(parameters));
    }

    /// <summary>Gets one employee by ID.</summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType<EmployeeDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<EmployeeDto>> GetById(int id)
    {
        return Ok(await employeeService.GetByIdAsync(id));
    }

    /// <summary>Creates a new employee.</summary>
    [HttpPost]
    [ProducesResponseType<EmployeeDto>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<EmployeeDto>> Create(EmployeeRequestDto request)
    {
        var created = await employeeService.CreateAsync(request);
        // 201 Created + a Location header pointing to GET /api/employees/{id}
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    /// <summary>Updates an existing employee.</summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType<EmployeeDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<EmployeeDto>> Update(int id, EmployeeRequestDto request)
    {
        return Ok(await employeeService.UpdateAsync(id, request));
    }

    /// <summary>Deletes an employee.</summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id)
    {
        await employeeService.DeleteAsync(id);
        return NoContent();
    }
}
