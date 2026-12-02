using System.Text.Json.Serialization;

namespace EmployeeManagement.Api.Models;

/// <summary>
/// A person who can log in. This is separate from Employee:
/// an Employee is the HR record, a User is the login account.
/// An admin may have no EmployeeId. An employee login must point at one employee.
/// </summary>
public class User
{
    public int Id { get; set; }

    public string Email { get; set; } = string.Empty;

    // Never send this to the browser. [JsonIgnore] is a safety net if a User is ever serialized by mistake.
    [JsonIgnore]
    public string PasswordHash { get; set; } = string.Empty;

    public UserRole Role { get; set; }

    // Null for admin accounts. Set for employee accounts.
    public int? EmployeeId { get; set; }

    public Employee? Employee { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }
}
