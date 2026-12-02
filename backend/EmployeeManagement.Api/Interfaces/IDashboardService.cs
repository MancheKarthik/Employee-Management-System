using EmployeeManagement.Api.DTOs;

namespace EmployeeManagement.Api.Interfaces;

public interface IDashboardService
{
    Task<DashboardDto> GetDashboardAsync();
}
