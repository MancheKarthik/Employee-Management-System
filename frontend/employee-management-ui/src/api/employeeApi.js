import apiClient from './apiClient'

// Drops empty filters so the URL stays clean, e.g. /employees?search=priya instead of ?search=&departmentId=
function toQueryParams(filters) {
  return Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== '' && value !== null && value !== undefined),
  )
}

export async function getEmployees(filters = {}) {
  const response = await apiClient.get('/employees', { params: toQueryParams(filters) })
  return response.data
}

export async function getEmployee(id) {
  const response = await apiClient.get(`/employees/${id}`)
  return response.data
}

export async function createEmployee(employee) {
  const response = await apiClient.post('/employees', employee)
  return response.data
}

export async function updateEmployee(id, employee) {
  const response = await apiClient.put(`/employees/${id}`, employee)
  return response.data
}

export async function deleteEmployee(id) {
  await apiClient.delete(`/employees/${id}`)
}
