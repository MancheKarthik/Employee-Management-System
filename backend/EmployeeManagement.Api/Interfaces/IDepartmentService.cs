using EmployeeManagement.Api.DTOs;

namespace EmployeeManagement.Api.Interfaces;

public interface IDepartmentService
{
    Task<List<DepartmentDto>> GetAllAsync();
    Task<DepartmentDetailsDto> GetByIdAsync(int id);
    Task<DepartmentDto> CreateAsync(DepartmentRequestDto request);
    Task<DepartmentDto> UpdateAsync(int id, DepartmentRequestDto request);
    Task DeleteAsync(int id);
}
