namespace EmployeeManagement.Api.Models;

/// <summary>
/// Database entity for an employee. Each employee belongs to exactly one department.
/// </summary>
public class Employee
{
    public int Id { get; set; }

    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string Phone { get; set; } = string.Empty;

    public string Gender { get; set; } = string.Empty;

    // DateOnly maps to the SQL Server "date" type (no time part).
    public DateOnly DateOfBirth { get; set; }

    public string JobTitle { get; set; } = string.Empty;

    public decimal Salary { get; set; }

    public DateOnly HireDate { get; set; }

    // Foreign key to the Departments table.
    public int DepartmentId { get; set; }

    // Navigation property: the department this employee belongs to.
    public Department? Department { get; set; }

    public string? Address { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; }

    // The login for this employee, if HR has created one. Null when the person cannot sign in yet.
    public User? User { get; set; }
}
