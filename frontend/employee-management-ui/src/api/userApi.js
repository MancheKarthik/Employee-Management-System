import apiClient from './apiClient'

export async function createEmployeeAccount({ employeeId, email, initialPassword }) {
  const { data } = await apiClient.post('/users/create-employee-account', {
    employeeId,
    email,
    initialPassword,
  })
  return data
}

export async function setAccountStatus(userId, isActive) {
  const { data } = await apiClient.patch(`/users/${userId}/status`, { isActive })
  return data
}
