namespace EmployeeManagement.Api.Models;

/// <summary>
/// The two roles this application understands.
/// Stored in the database as the text "Admin" or "Employee".
/// </summary>
public enum UserRole
{
    Admin,
    Employee
}

/// <summary>
/// The same role names as strings, for [Authorize(Roles = ...)] attributes.
/// </summary>
public static class AppRoles
{
    public const string Admin = nameof(UserRole.Admin);
    public const string Employee = nameof(UserRole.Employee);
}
