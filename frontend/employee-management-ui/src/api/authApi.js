import apiClient from './apiClient'

/** Logs in and returns the safe user object. The access token is left in the HttpOnly cookie. */
export async function login(email, password) {
  const { data } = await apiClient.post(
    '/auth/login',
    { email, password },
    { headers: { 'X-Use-Cookie-Auth': 'true' } },
  )
  return data.user
}

export async function getCurrentUser() {
  const { data } = await apiClient.get('/auth/me')
  return data
}

export async function logout() {
  await apiClient.post('/auth/logout')
}

export async function changePassword(currentPassword, newPassword) {
  await apiClient.post('/auth/change-password', { currentPassword, newPassword })
}
