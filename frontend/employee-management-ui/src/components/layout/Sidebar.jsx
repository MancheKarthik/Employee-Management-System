import { NavLink } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import useToast from '../../hooks/useToast'
import { getErrorMessage } from '../../utils/apiErrors'
import Icon from '../ui/Icon.jsx'

const adminNav = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/employees', label: 'Employees', icon: 'users' },
  { to: '/departments', label: 'Departments', icon: 'building' },
  { to: '/account/password', label: 'Password', icon: 'lock' },
]

const employeeNav = [
  { to: '/me', label: 'My profile', icon: 'users', end: true },
  { to: '/account/password', label: 'Password', icon: 'lock' },
]

/**
 * Left navigation. On small screens it slides in when isOpen is true.
 * The links depend on the signed-in role. The API still enforces those permissions.
 */
export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth()
  const { showError } = useToast()
  const navItems = user?.role === 'Employee' ? employeeNav : adminNav

  return (
    <>
      {isOpen && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={onClose} aria-hidden="true" />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Icon name="briefcase" className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">EmployeeHub</p>
            <p className="text-xs text-slate-500">{user?.role === 'Employee' ? 'Employee portal' : 'Management System'}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon name={item.icon} className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200 px-4 py-4">
          <p className="truncate px-2 text-xs text-slate-500" title={user?.email}>
            {user?.email}
          </p>
          <p className="px-2 text-xs text-slate-400">{user?.role}</p>
          <button
            type="button"
            onClick={() => {
              onClose()
              logout().catch((err) => showError(getErrorMessage(err, 'Could not log out. Please try again.')))
            }}
            className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <Icon name="log-out" className="h-5 w-5" />
            Log out
          </button>
        </div>
      </aside>
    </>
  )
}
