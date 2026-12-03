import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import PasswordField from '../components/auth/PasswordField.jsx'
import Button from '../components/ui/Button.jsx'
import FormField from '../components/ui/FormField.jsx'
import Icon from '../components/ui/Icon.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'
import { homePathForRole } from '../utils/roles'
import useAuth from '../hooks/useAuth'
import { getErrorMessage, getFieldErrors } from '../utils/apiErrors'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginPage() {
  const { user, isLoading, login } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(location.state?.message || '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <LoadingSpinner message="Checking your session..." />
      </div>
    )
  }

  if (user) {
    return <Navigate to={homePathForRole(user.role)} replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!email.trim()) nextErrors.email = 'Email is required.'
    else if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Password is required.'
    setFieldErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      await login(email.trim(), password)
    } catch (err) {
      const apiFieldErrors = getFieldErrors(err)
      if (Object.keys(apiFieldErrors).length > 0) setFieldErrors(apiFieldErrors)
      setFormError(getErrorMessage(err, 'Invalid email or password.'))
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Icon name="briefcase" className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">EmployeeHub-CI/CD Implemented</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to the employee management portal</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8" noValidate>
          {formError && (
            <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {formError}
            </p>
          )}

          <div className="space-y-4">
            <FormField label="Email" htmlFor="email" required error={fieldErrors.email}>
              <input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClass(fieldErrors.email)}
                placeholder="you@example.com"
              />
            </FormField>

            <FormField label="Password" htmlFor="password" required error={fieldErrors.password}>
              <PasswordField
                id="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                hasError={Boolean(fieldErrors.password)}
                placeholder="Enter your password"
              />
            </FormField>
          </div>

          <Button type="submit" className="mt-6 w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </Button>

          <p className="mt-4 text-center text-xs text-slate-500">
            Accounts are created by HR. There is no public registration.
          </p>
        </form>
      </div>
    </div>
  )
}

function inputClass(error) {
  const base =
    'block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2'
  return error
    ? `${base} border-red-400 focus:border-red-500 focus:ring-red-200`
    : `${base} border-slate-300 focus:border-blue-500 focus:ring-blue-200`
}
