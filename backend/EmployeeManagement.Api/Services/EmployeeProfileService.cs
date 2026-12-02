using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Exceptions;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services;

/// <summary>
/// Employee self-service. The employee id always comes from the User row linked to the JWT,
/// never from a value the browser sends.
/// </summary>
public class EmployeeProfileService(AppDbContext context) : IEmployeeProfileService
{
    public Task<EmployeeProfileDto> GetMyProfileAsync(int userId) => LoadProfileAsync(userId);

    public async Task<EmployeeProfileDto> UpdateMyProfileAsync(int userId, EmployeeSelfUpdateDto request)
    {
        var employee = await LoadEmployeeForUpdateAsync(userId);
        employee.Phone = request.Phone.Trim();
        employee.Address = string.IsNullOrWhiteSpace(request.Address) ? null : request.Address.Trim();
        await context.SaveChangesAsync();
        return employee.ToProfileDto();
    }

    private async Task<EmployeeProfileDto> LoadProfileAsync(int userId)
    {
        var employee = await LoadEmployeeQuery(userId).FirstOrDefaultAsync()
            ?? throw new NotFoundException("Your employee record could not be found.");
        return employee.ToProfileDto();
    }

    private async Task<Employee> LoadEmployeeForUpdateAsync(int userId)
    {
        var user = await RequireEmployeeUserAsync(userId);
        return await context.Employees
            .Include(e => e.Department)
            .FirstOrDefaultAsync(e => e.Id == user.EmployeeId)
            ?? throw new NotFoundException("Your employee record could not be found.");
    }

    private IQueryable<Employee> LoadEmployeeQuery(int userId)
    {
        // The employee id is a subquery on the signed-in user, not a parameter from the client.
        return context.Employees
            .AsNoTracking()
            .Include(e => e.Department)
            .Where(e => context.Users.Any(u =>
                u.Id == userId &&
                u.Role == UserRole.Employee &&
                u.EmployeeId != null &&
                u.EmployeeId == e.Id));
    }

    private async Task<User> RequireEmployeeUserAsync(int userId)
    {
        var user = await context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw new UnauthorizedException("Your session is no longer valid. Please log in again.");

        if (user.Role != UserRole.Employee || user.EmployeeId is null)
        {
            throw new ForbiddenException("This account is not linked to an employee profile.");
        }

        return user;
    }
}
