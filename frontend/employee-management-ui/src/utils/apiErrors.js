import { API_BASE_URL } from '../api/apiClient'

/**
 * Turns an Axios error into one human-readable sentence.
 * The API returns ProblemDetails JSON: { title, status, detail } or, for validation errors, { title, errors }.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error?.response) {
    return `Cannot reach the server at ${API_BASE_URL}. Make sure the backend API is running.`
  }

  const data = error.response.data
  if (data?.detail) return data.detail
  if (data?.errors) return 'Please correct the highlighted fields.'
  if (error.response.status === 404) return 'The requested record was not found.'
  return data?.title || fallback
}

/**
 * Converts the API's validation errors ({ "FirstName": ["..."] }) into { firstName: "..." }
 * so they can be shown under the matching form field.
 */
export function getFieldErrors(error) {
  const errors = error?.response?.data?.errors
  if (!errors) return {}

  const fieldErrors = {}
  for (const [key, messages] of Object.entries(errors)) {
    const cleanKey = key.replace(/^\$\./, '')
    const field = cleanKey.charAt(0).toLowerCase() + cleanKey.slice(1)
    fieldErrors[field] = Array.isArray(messages) ? messages[0] : String(messages)
  }
  return fieldErrors
}
