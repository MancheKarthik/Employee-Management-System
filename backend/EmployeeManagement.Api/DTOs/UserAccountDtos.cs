using System.ComponentModel.DataAnnotations;

namespace EmployeeManagement.Api.DTOs;

/// <summary>
/// Admin-only request. There is no Role field: the server always assigns Employee.
/// </summary>
public class CreateEmployeeAccountDto
{
    [Required(ErrorMessage = "Employee is required.")]
    [Range(1, int.MaxValue, ErrorMessage = "Please choose a valid employee.")]
    public int? EmployeeId { get; set; }

    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress(ErrorMessage = "Please enter a valid email address.")]
    [StringLength(100, ErrorMessage = "Email cannot exceed 100 characters.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Initial password is required.")]
    [StringLength(72, MinimumLength = 8, ErrorMessage = "Password must be between 8 and 72 characters.")]
    public string InitialPassword { get; set; } = string.Empty;
}

public class SetAccountStatusDto
{
    [Required(ErrorMessage = "isActive is required.")]
    public bool? IsActive { get; set; }
}

/// <summary>
/// What we return after creating or updating a login. Password and hash are not included.
/// </summary>
public class UserAccountDto
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public int? EmployeeId { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
