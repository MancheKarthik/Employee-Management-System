import axios from 'axios'

// The API URL comes from the .env file (VITE_API_BASE_URL).
// Use "/api" in development so Vite proxies the request and the login cookie stays on this site.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 120000,
  // Send the HttpOnly login cookie with every request.
  withCredentials: true,
})

function readCookie(name) {
  const prefix = `${name}=`
  for (const part of document.cookie.split(';')) {
    const trimmed = part.trim()
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length))
    }
  }
  return ''
}

let onUnauthorized = null

/** AuthProvider registers this so a 401 can clear the session and open the login page. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

apiClient.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase()
  if (method !== 'get' && method !== 'head') {
    const csrf = readCookie('csrf_token')
    if (csrf) {
      config.headers['X-CSRF-TOKEN'] = csrf
    }
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    const status = error.response?.status
    const detail = error.response?.data?.detail || ''

    if (status === 401 && !url.includes('/auth/login')) {
      onUnauthorized?.()
    } else if (status === 403 && /inactive/i.test(detail)) {
      onUnauthorized?.('This account is inactive. Please contact your administrator.')
    }

    return Promise.reject(error)
  },
)

export default apiClient
