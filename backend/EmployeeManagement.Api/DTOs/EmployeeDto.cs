namespace EmployeeManagement.Api.DTOs;

/// <summary>
/// What the API sends back for an employee (response shape).
/// </summary>
public class EmployeeDto
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Gender { get; set; } = string.Empty;
    public DateOnly DateOfBirth { get; set; }
    public string JobTitle { get; set; } = string.Empty;
    public decimal Salary { get; set; }
    public DateOnly HireDate { get; set; }
    public int DepartmentId { get; set; }
    public string DepartmentName { get; set; } = string.Empty;
    public string? Address { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }

    // Login-account summary for the admin screens. The password hash is never included.
    public bool HasLoginAccount { get; set; }
    public int? UserId { get; set; }
    public string? LoginEmail { get; set; }
    public bool? LoginAccountIsActive { get; set; }
}
