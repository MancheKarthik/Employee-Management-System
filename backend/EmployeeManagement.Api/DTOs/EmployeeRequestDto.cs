using System.ComponentModel.DataAnnotations;

namespace EmployeeManagement.Api.DTOs;

/// <summary>
/// What the client sends when creating (POST) or updating (PUT) an employee.
/// Because the controller has [ApiController], ASP.NET Core checks these rules automatically
/// and returns 400 Bad Request with the error messages if any rule fails.
/// </summary>
public class EmployeeRequestDto : IValidatableObject
{
    private const string NamePattern = @"^[\p{L} .'-]+$";

    [Required(ErrorMessage = "First name is required.")]
    [StringLength(50, ErrorMessage = "First name cannot exceed 50 characters.")]
    [RegularExpression(NamePattern, ErrorMessage = "First name can only contain letters, spaces, apostrophes, periods and hyphens.")]
    public string FirstName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Last name is required.")]
    [StringLength(50, ErrorMessage = "Last name cannot exceed 50 characters.")]
    [RegularExpression(NamePattern, ErrorMessage = "Last name can only contain letters, spaces, apostrophes, periods and hyphens.")]
    public string LastName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress(ErrorMessage = "Please enter a valid email address.")]
    [StringLength(100, ErrorMessage = "Email cannot exceed 100 characters.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Phone number is required.")]
    [RegularExpression(@"^\+?[0-9\s\-()]{7,20}$", ErrorMessage = "Phone number must be 7-20 characters and contain only digits, spaces, dashes, brackets and an optional leading +.")]
    public string Phone { get; set; } = string.Empty;

    [Required(ErrorMessage = "Gender is required.")]
    [RegularExpression("^(Male|Female|Other)$", ErrorMessage = "Gender must be Male, Female or Other.")]
    public string Gender { get; set; } = string.Empty;

    // Nullable so that a missing value is caught by [Required] instead of silently becoming 0001-01-01.
    [Required(ErrorMessage = "Date of birth is required.")]
    public DateOnly? DateOfBirth { get; set; }

    [Required(ErrorMessage = "Job title is required.")]
    [StringLength(100, ErrorMessage = "Job title cannot exceed 100 characters.")]
    public string JobTitle { get; set; } = string.Empty;

    [Required(ErrorMessage = "Salary is required.")]
    [Range(1.0, 100_000_000.0, ErrorMessage = "Salary must be between 1 and 100,000,000.")]
    public decimal? Salary { get; set; }

    [Required(ErrorMessage = "Hire date is required.")]
    public DateOnly? HireDate { get; set; }

    [Required(ErrorMessage = "Department is required.")]
    [Range(1, int.MaxValue, ErrorMessage = "Please select a valid department.")]
    public int? DepartmentId { get; set; }

    [StringLength(250, ErrorMessage = "Address cannot exceed 250 characters.")]
    public string? Address { get; set; }

    public bool IsActive { get; set; } = true;

    /// <summary>
    /// Rules that involve more than one field or today's date.
    /// ASP.NET Core runs this after the attribute rules above pass.
    /// </summary>
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        var today = DateOnly.FromDateTime(DateTime.Today);

        if (DateOfBirth.HasValue && DateOfBirth.Value > today.AddYears(-18))
        {
            yield return new ValidationResult("Employee must be at least 18 years old.", [nameof(DateOfBirth)]);
        }

        if (DateOfBirth.HasValue && DateOfBirth.Value < new DateOnly(1900, 1, 1))
        {
            yield return new ValidationResult("Please enter a realistic date of birth.", [nameof(DateOfBirth)]);
        }

        if (HireDate.HasValue && HireDate.Value > today)
        {
            yield return new ValidationResult("Hire date cannot be in the future.", [nameof(HireDate)]);
        }

        if (HireDate.HasValue && DateOfBirth.HasValue && HireDate.Value <= DateOfBirth.Value)
        {
            yield return new ValidationResult("Hire date must be after the date of birth.", [nameof(HireDate)]);
        }
    }
}
