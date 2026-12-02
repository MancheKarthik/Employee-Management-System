namespace EmployeeManagement.Api.DTOs;

/// <summary>
/// Summary statistics returned by GET /api/dashboard.
/// </summary>
public class DashboardDto
{
    public int TotalEmployees { get; set; }
    public int ActiveEmployees { get; set; }
    public int InactiveEmployees { get; set; }
    public int TotalDepartments { get; set; }
    public List<DepartmentEmployeeCountDto> EmployeesByDepartment { get; set; } = [];
    public List<EmployeeDto> RecentEmployees { get; set; } = [];
}

public class DepartmentEmployeeCountDto
{
    public int DepartmentId { get; set; }
    public string DepartmentName { get; set; } = string.Empty;
    public int EmployeeCount { get; set; }
    public int ActiveEmployeeCount { get; set; }
}
