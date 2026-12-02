using EmployeeManagement.Api.DTOs;

namespace EmployeeManagement.Api.Interfaces;

public interface IEmployeeProfileService
{
    Task<EmployeeProfileDto> GetMyProfileAsync(int userId);
    Task<EmployeeProfileDto> UpdateMyProfileAsync(int userId, EmployeeSelfUpdateDto request);
}
