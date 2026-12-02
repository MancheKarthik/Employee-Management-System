import Button from '../components/ui/Button.jsx'
import useAuth from '../hooks/useAuth'
import { homePathForRole } from '../utils/roles.js'

export default function NotFoundPage() {
  const { user } = useAuth()

  return (
    <div className="flex flex-col items-center py-24 text-center">
      <p className="text-sm font-semibold text-blue-600">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-500">The page you are looking for doesn't exist.</p>
      <Button to={homePathForRole(user?.role)} className="mt-6">
        Back to home
      </Button>
    </div>
  )
}
