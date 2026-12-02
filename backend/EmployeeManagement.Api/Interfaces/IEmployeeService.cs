using EmployeeManagement.Api.DTOs;

namespace EmployeeManagement.Api.Interfaces;

public interface IEmployeeService
{
    Task<List<EmployeeDto>> GetAllAsync(EmployeeQueryParameters parameters);
    Task<EmployeeDto> GetByIdAsync(int id);
    Task<EmployeeDto> CreateAsync(EmployeeRequestDto request);
    Task<EmployeeDto> UpdateAsync(int id, EmployeeRequestDto request);
    Task DeleteAsync(int id);
}
