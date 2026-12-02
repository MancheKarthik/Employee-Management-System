using EmployeeManagement.Api.Data;
using EmployeeManagement.Api.DTOs;
using EmployeeManagement.Api.Exceptions;
using EmployeeManagement.Api.Interfaces;
using EmployeeManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Api.Services;

public class UserAccountService(AppDbContext context) : IUserAccountService
{
    public async Task<UserAccountDto> CreateEmployeeAccountAsync(CreateEmployeeAccountDto request)
    {
        var employeeId = request.EmployeeId!.Value;
        var employeeExists = await context.Employees.AnyAsync(e => e.Id == employeeId);
        if (!employeeExists)
        {
            throw new NotFoundException($"Employee with ID {employeeId} was not found.");
        }

        var alreadyHasAccount = await context.Users.AnyAsync(u => u.EmployeeId == employeeId);
        if (alreadyHasAccount)
        {
            throw new ConflictException("This employee already has a login account.");
        }

        var email = DtoMappings.NormalizeEmail(request.Email);
        var emailTaken = await context.Users.AnyAsync(u => u.Email == email);
        if (emailTaken)
        {
            throw new ConflictException($"An account with the email '{email}' already exists.");
        }

        var now = DateTime.UtcNow;
        var user = new User
        {
            Email = email,
            PasswordHash = PasswordHasher.Hash(request.InitialPassword),
            Role = UserRole.Employee,
            EmployeeId = employeeId,
            IsActive = true,
            CreatedAt = now,
            UpdatedAt = now
        };

        context.Users.Add(user);
        try
        {
            await context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // The unique indexes are the final guard if two requests race.
            throw new ConflictException("An account with this email already exists, or this employee already has a login.");
        }

        return user.ToAccountDto();
    }

    public async Task<UserAccountDto> SetActiveAsync(int userId, bool isActive, int currentUserId)
    {
        if (userId == currentUserId && !isActive)
        {
            throw new BadRequestException("You cannot deactivate your own account.");
        }

        var user = await context.Users.FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw new NotFoundException($"User account with ID {userId} was not found.");

        user.IsActive = isActive;
        user.UpdatedAt = DateTime.UtcNow;
        await context.SaveChangesAsync();
        return user.ToAccountDto();
    }
}
