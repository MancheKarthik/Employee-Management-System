import { Navigate, Outlet, useLocation } from 'react-router-dom'
import ErrorMessage from '../ui/ErrorMessage.jsx'
import LoadingSpinner from '../ui/LoadingSpinner.jsx'
import useAuth from '../../hooks/useAuth'
import { homePathForRole } from '../../utils/roles.js'

/** Sends anonymous visitors to the login page. The API still checks the cookie on every request. */
export function RequireAuth() {
  const { user, isLoading, error, refresh } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <LoadingSpinner message="Checking your session..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24">
        <ErrorMessage message={error} onRetry={refresh} />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

/** Sends a signed-in person to their own home when they open a page for the other role. */
export function RequireRole({ role }) {
  const { user } = useAuth()
  if (user.role !== role) {
    return <Navigate to={homePathForRole(user.role)} replace />
  }
  return <Outlet />
}
