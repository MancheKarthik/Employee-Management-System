using EmployeeManagement.Api.DTOs;

namespace EmployeeManagement.Api.Interfaces;

public interface IUserAccountService
{
    Task<UserAccountDto> CreateEmployeeAccountAsync(CreateEmployeeAccountDto request);
    Task<UserAccountDto> SetActiveAsync(int userId, bool isActive, int currentUserId);
}
