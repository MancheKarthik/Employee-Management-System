using System.ComponentModel.DataAnnotations;

namespace EmployeeManagement.Api.DTOs;

/// <summary>
/// Department response shape used in lists.
/// </summary>
public class DepartmentDto
{
    public int Id { get; set; }
    public string DepartmentName { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
    public int EmployeeCount { get; set; }
}

/// <summary>
/// Department response shape for GET /api/departments/{id}, including its employees.
/// </summary>
public class DepartmentDetailsDto : DepartmentDto
{
    public List<EmployeeDto> Employees { get; set; } = [];
}

/// <summary>
/// What the client sends when creating or updating a department.
/// </summary>
public class DepartmentRequestDto
{
    [Required(ErrorMessage = "Department name is required.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Department name must be between 2 and 100 characters.")]
    public string DepartmentName { get; set; } = string.Empty;

    [StringLength(500, ErrorMessage = "Description cannot exceed 500 characters.")]
    public string? Description { get; set; }
}
