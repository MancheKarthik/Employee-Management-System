import apiClient from './apiClient'

export async function getDepartments() {
  const response = await apiClient.get('/departments')
  return response.data
}

export async function getDepartment(id) {
  const response = await apiClient.get(`/departments/${id}`)
  return response.data
}

export async function createDepartment(department) {
  const response = await apiClient.post('/departments', department)
  return response.data
}

export async function updateDepartment(id, department) {
  const response = await apiClient.put(`/departments/${id}`, department)
  return response.data
}

export async function deleteDepartment(id) {
  await apiClient.delete(`/departments/${id}`)
}
