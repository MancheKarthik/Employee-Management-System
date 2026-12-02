using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services;

/// <summary>
/// Calculates the statistics shown on the dashboard page.
/// </summary>
public class DashboardService(AppDbContext context) : IDashboardService
{
    private const int RecentEmployeeCount = 5;

    public async Task<DashboardDto> GetDashboardAsync()
    {
        var totalEmployees = await context.Employees.CountAsync();
        var activeEmployees = await context.Employees.CountAsync(e => e.IsActive);
        var totalDepartments = await context.Departments.CountAsync();

        // Starting from Departments means departments with zero employees still appear.
        var employeesByDepartment = await context.Departments
            .AsNoTracking()
            .OrderBy(d => d.DepartmentName)
            .Select(d => new DepartmentEmployeeCountDto
            {
                DepartmentId = d.Id,
                DepartmentName = d.DepartmentName,
                EmployeeCount = d.Employees.Count,
                ActiveEmployeeCount = d.Employees.Count(e => e.IsActive)
            })
            .ToListAsync();

        var recentEmployees = await context.Employees
            .AsNoTracking()
            .Include(e => e.Department)
            .Include(e => e.User)
            .OrderByDescending(e => e.CreatedAt)
            .ThenByDescending(e => e.Id)
            .Take(RecentEmployeeCount)
            .ToListAsync();

        return new DashboardDto
        {
            TotalEmployees = totalEmployees,
            ActiveEmployees = activeEmployees,
            InactiveEmployees = totalEmployees - activeEmployees,
            TotalDepartments = totalDepartments,
            EmployeesByDepartment = employeesByDepartment,
            RecentEmployees = recentEmployees.Select(e => e.ToDto()).ToList()
        };
    }
}
