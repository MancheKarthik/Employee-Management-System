namespace EmployeeManagement.Api.Models;

/// <summary>
/// Database entity for a department. One department has many employees.
/// </summary>
public class Department
{
    public int Id { get; set; }

    public string DepartmentName { get; set; } = string.Empty;

    public string? Description { get; set; }

    public DateTime CreatedAt { get; set; }

    // Navigation property: lets EF Core load the employees that belong to this department.
    public ICollection<Employee> Employees { get; set; } = new List<Employee>();
}
