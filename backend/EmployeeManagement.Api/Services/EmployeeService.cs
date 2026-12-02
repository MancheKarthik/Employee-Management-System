using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Exceptions;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services;

/// <summary>
/// Business logic for employees. The DbContext is injected by ASP.NET Core (dependency injection).
/// </summary>
public class EmployeeService(AppDbContext context) : IEmployeeService
{
    public async Task<List<EmployeeDto>> GetAllAsync(EmployeeQueryParameters parameters)
    {
        // AsNoTracking: read-only query, so EF Core doesn't need to watch these objects for changes.
        // Include: also load each employee's Department (SQL JOIN).
        var query = context.Employees
            .AsNoTracking()
            .Include(e => e.Department)
            .Include(e => e.User)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(parameters.Search))
        {
            var term = parameters.Search.Trim();
            query = query.Where(e =>
                e.FirstName.Contains(term) ||
                e.LastName.Contains(term) ||
                (e.FirstName + " " + e.LastName).Contains(term) ||
                e.Email.Contains(term));
        }

        if (parameters.DepartmentId.HasValue)
        {
            query = query.Where(e => e.DepartmentId == parameters.DepartmentId.Value);
        }

        if (parameters.IsActive.HasValue)
        {
            query = query.Where(e => e.IsActive == parameters.IsActive.Value);
        }

        var employees = await query.OrderBy(e => e.Id).ToListAsync();
        return employees.Select(e => e.ToDto()).ToList();
    }

    public async Task<EmployeeDto> GetByIdAsync(int id)
    {
        var employee = await context.Employees
            .AsNoTracking()
            .Include(e => e.Department)
            .Include(e => e.User)
            .FirstOrDefaultAsync(e => e.Id == id)
            ?? throw new NotFoundException($"Employee with ID {id} was not found.");

        return employee.ToDto();
    }

    public async Task<EmployeeDto> CreateAsync(EmployeeRequestDto request)
    {
        await EnsureDepartmentExistsAsync(request.DepartmentId!.Value);
        await EnsureEmailIsUniqueAsync(request.Email, excludeEmployeeId: null);

        var employee = new Employee { CreatedAt = DateTime.UtcNow };
        request.ApplyTo(employee);

        context.Employees.Add(employee);
        await context.SaveChangesAsync();

        return await GetByIdAsync(employee.Id);
    }

    public async Task<EmployeeDto> UpdateAsync(int id, EmployeeRequestDto request)
    {
        var employee = await context.Employees.FindAsync(id)
            ?? throw new NotFoundException($"Employee with ID {id} was not found.");

        await EnsureDepartmentExistsAsync(request.DepartmentId!.Value);
        await EnsureEmailIsUniqueAsync(request.Email, excludeEmployeeId: id);

        request.ApplyTo(employee);
        await context.SaveChangesAsync();

        return await GetByIdAsync(id);
    }

    public async Task DeleteAsync(int id)
    {
        var employee = await context.Employees.FindAsync(id)
            ?? throw new NotFoundException($"Employee with ID {id} was not found.");

        // Delete the login first. The foreign key is ON DELETE NO ACTION, so SQL Server
        // would reject removing the employee while a user still points at them.
        var login = await context.Users.FirstOrDefaultAsync(u => u.EmployeeId == employee.Id);
        if (login is not null)
        {
            context.Users.Remove(login);
        }

        context.Employees.Remove(employee);
        await context.SaveChangesAsync();
    }

    private async Task EnsureDepartmentExistsAsync(int departmentId)
    {
        var exists = await context.Departments.AnyAsync(d => d.Id == departmentId);
        if (!exists)
        {
            throw new BadRequestException($"Department with ID {departmentId} does not exist.");
        }
    }

    private async Task EnsureEmailIsUniqueAsync(string email, int? excludeEmployeeId)
    {
        var normalizedEmail = DtoMappings.NormalizeEmail(email);
        var emailTaken = await context.Employees.AnyAsync(e =>
            e.Email == normalizedEmail && e.Id != excludeEmployeeId);

        if (emailTaken)
        {
            throw new ConflictException($"An employee with the email '{normalizedEmail}' already exists.");
        }
    }
}
