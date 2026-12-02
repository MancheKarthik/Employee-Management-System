import apiClient from './apiClient'

export async function getMyProfile() {
  const { data } = await apiClient.get('/me/profile')
  return data
}

export async function updateMyProfile({ phone, address }) {
  const { data } = await apiClient.put('/me/profile', { phone, address })
  return data
}
