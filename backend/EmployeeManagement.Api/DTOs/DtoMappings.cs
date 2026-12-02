using EmployeeManagement.Api.Models;

namespace EmployeeManagement.Api.DTOs;

/// <summary>
/// Simple hand-written conversions between database entities and DTOs.
/// (No AutoMapper needed for a project this size.)
/// </summary>
public static class DtoMappings
{
    public static EmployeeDto ToDto(this Employee employee) => new()
    {
        Id = employee.Id,
        FirstName = employee.FirstName,
        LastName = employee.LastName,
        FullName = $"{employee.FirstName} {employee.LastName}",
        Email = employee.Email,
        Phone = employee.Phone,
        Gender = employee.Gender,
        DateOfBirth = employee.DateOfBirth,
        JobTitle = employee.JobTitle,
        Salary = employee.Salary,
        HireDate = employee.HireDate,
        DepartmentId = employee.DepartmentId,
        DepartmentName = employee.Department?.DepartmentName ?? string.Empty,
        Address = employee.Address,
        IsActive = employee.IsActive,
        CreatedAt = employee.CreatedAt,
        HasLoginAccount = employee.User is not null,
        UserId = employee.User?.Id,
        LoginEmail = employee.User?.Email,
        LoginAccountIsActive = employee.User?.IsActive
    };

    /// <summary>
    /// The employee's own view. Salary, role and the login hash are not copied here.
    /// </summary>
    public static EmployeeProfileDto ToProfileDto(this Employee employee) => new()
    {
        Id = employee.Id,
        FirstName = employee.FirstName,
        LastName = employee.LastName,
        FullName = $"{employee.FirstName} {employee.LastName}",
        Email = employee.Email,
        Phone = employee.Phone,
        Address = employee.Address,
        DepartmentId = employee.DepartmentId,
        DepartmentName = employee.Department?.DepartmentName ?? string.Empty,
        JobTitle = employee.JobTitle,
        HireDate = employee.HireDate,
        IsActive = employee.IsActive
    };

    public static CurrentUserDto ToCurrentUser(this User user) => new()
    {
        Id = user.Id,
        Email = user.Email,
        Role = user.Role.ToString(),
        EmployeeId = user.EmployeeId,
        IsActive = user.IsActive
    };

    public static UserAccountDto ToAccountDto(this User user) => new()
    {
        Id = user.Id,
        Email = user.Email,
        Role = user.Role.ToString(),
        EmployeeId = user.EmployeeId,
        IsActive = user.IsActive,
        CreatedAt = user.CreatedAt,
        UpdatedAt = user.UpdatedAt
    };

    /// <summary>
    /// Copies the values from a request DTO onto an entity (used by both create and update).
    /// Text is trimmed and the email is lower-cased so duplicates are detected reliably.
    /// </summary>
    public static void ApplyTo(this EmployeeRequestDto request, Employee employee)
    {
        employee.FirstName = request.FirstName.Trim();
        employee.LastName = request.LastName.Trim();
        employee.Email = NormalizeEmail(request.Email);
        employee.Phone = request.Phone.Trim();
        employee.Gender = request.Gender;
        employee.DateOfBirth = request.DateOfBirth!.Value;
        employee.JobTitle = request.JobTitle.Trim();
        employee.Salary = request.Salary!.Value;
        employee.HireDate = request.HireDate!.Value;
        employee.DepartmentId = request.DepartmentId!.Value;
        employee.Address = string.IsNullOrWhiteSpace(request.Address) ? null : request.Address.Trim();
        employee.IsActive = request.IsActive;
    }

    public static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();
}
