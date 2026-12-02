namespace EmployeeManagement.Api.DTOs;

/// <summary>
/// Optional filters for GET /api/employees, read from the query string.
/// Example: /api/employees?search=priya&amp;departmentId=1&amp;isActive=true
/// </summary>
public class EmployeeQueryParameters
{
    /// <summary>Matches first name, last name, full name or email.</summary>
    public string? Search { get; set; }

    public int? DepartmentId { get; set; }

    public bool? IsActive { get; set; }
}
