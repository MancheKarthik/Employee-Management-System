using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Exceptions;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services;

/// <summary>
/// Business logic for departments.
/// </summary>
public class DepartmentService(AppDbContext context) : IDepartmentService
{
    public async Task<List<DepartmentDto>> GetAllAsync()
    {
        // Projecting with Select lets SQL Server count the employees for us.
        return await context.Departments
            .AsNoTracking()
            .OrderBy(d => d.DepartmentName)
            .Select(d => new DepartmentDto
            {
                Id = d.Id,
                DepartmentName = d.DepartmentName,
                Description = d.Description,
                CreatedAt = d.CreatedAt,
                EmployeeCount = d.Employees.Count
            })
            .ToListAsync();
    }

    public async Task<DepartmentDetailsDto> GetByIdAsync(int id)
    {
        var department = await context.Departments
            .AsNoTracking()
            .Include(d => d.Employees)
            .ThenInclude(e => e.User)
            .FirstOrDefaultAsync(d => d.Id == id)
            ?? throw new NotFoundException($"Department with ID {id} was not found.");

        var employees = department.Employees
            .OrderBy(e => e.FirstName)
            .ThenBy(e => e.LastName)
            .Select(e =>
            {
                var dto = e.ToDto();
                dto.DepartmentName = department.DepartmentName;
                return dto;
            })
            .ToList();

        return new DepartmentDetailsDto
        {
            Id = department.Id,
            DepartmentName = department.DepartmentName,
            Description = department.Description,
            CreatedAt = department.CreatedAt,
            EmployeeCount = employees.Count,
            Employees = employees
        };
    }

    public async Task<DepartmentDto> CreateAsync(DepartmentRequestDto request)
    {
        var name = request.DepartmentName.Trim();
        await EnsureNameIsUniqueAsync(name, excludeDepartmentId: null);

        var department = new Department
        {
            DepartmentName = name,
            Description = NormalizeDescription(request.Description),
            CreatedAt = DateTime.UtcNow
        };

        context.Departments.Add(department);
        await context.SaveChangesAsync();

        return ToDto(department, employeeCount: 0);
    }

    public async Task<DepartmentDto> UpdateAsync(int id, DepartmentRequestDto request)
    {
        var department = await context.Departments.FindAsync(id)
            ?? throw new NotFoundException($"Department with ID {id} was not found.");

        var name = request.DepartmentName.Trim();
        await EnsureNameIsUniqueAsync(name, excludeDepartmentId: id);

        department.DepartmentName = name;
        department.Description = NormalizeDescription(request.Description);
        await context.SaveChangesAsync();

        var employeeCount = await context.Employees.CountAsync(e => e.DepartmentId == id);
        return ToDto(department, employeeCount);
    }

    public async Task DeleteAsync(int id)
    {
        var department = await context.Departments.FindAsync(id)
            ?? throw new NotFoundException($"Department with ID {id} was not found.");

        var employeeCount = await context.Employees.CountAsync(e => e.DepartmentId == id);
        if (employeeCount > 0)
        {
            throw new ConflictException(
                $"Cannot delete the '{department.DepartmentName}' department because {employeeCount} employee(s) are assigned to it. " +
                "Move or delete those employees first.");
        }

        context.Departments.Remove(department);
        await context.SaveChangesAsync();
    }

    private async Task EnsureNameIsUniqueAsync(string name, int? excludeDepartmentId)
    {
        var nameTaken = await context.Departments.AnyAsync(d =>
            d.DepartmentName == name && d.Id != excludeDepartmentId);

        if (nameTaken)
        {
            throw new ConflictException($"A department named '{name}' already exists.");
        }
    }

    private static string? NormalizeDescription(string? description) =>
        string.IsNullOrWhiteSpace(description) ? null : description.Trim();

    private static DepartmentDto ToDto(Department department, int employeeCount) => new()
    {
        Id = department.Id,
        DepartmentName = department.DepartmentName,
        Description = department.Description,
        CreatedAt = department.CreatedAt,
        EmployeeCount = employeeCount
    };
}
