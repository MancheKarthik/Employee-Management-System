import { useState } from 'react'
import PasswordField from '../auth/PasswordField.jsx'
import Button from '../ui/Button.jsx'
import Card from '../ui/Card.jsx'
import FormField from '../ui/FormField.jsx'
import StatusBadge from '../ui/StatusBadge.jsx'
import { createEmployeeAccount, setAccountStatus } from '../../api/userApi'
import useToast from '../../hooks/useToast'
import { getErrorMessage, getFieldErrors } from '../../utils/apiErrors'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Admin-only card on the employee profile. Creates or enables/disables that person's login.
 */
export default function EmployeeAccountCard({ employee, onChanged }) {
  const { showSuccess, showError } = useToast()
  const [email, setEmail] = useState(employee.email ?? '')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

  const handleCreate = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!email.trim() || !EMAIL_PATTERN.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (password.length < 8 || password.length > 72) nextErrors.initialPassword = 'Password must be between 8 and 72 characters.'
    setFieldErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      await createEmployeeAccount({
        employeeId: employee.id,
        email: email.trim(),
        initialPassword: password,
      })
      setPassword('')
      showSuccess(`Login created for ${employee.fullName}. Share the password with them securely.`)
      onChanged()
    } catch (err) {
      setFieldErrors(getFieldErrors(err))
      setFormError(getErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStatus = async () => {
    setIsUpdatingStatus(true)
    try {
      const nextActive = !employee.loginAccountIsActive
      await setAccountStatus(employee.userId, nextActive)
      showSuccess(nextActive ? 'Login activated.' : 'Login deactivated.')
      onChanged()
    } catch (err) {
      showError(getErrorMessage(err))
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  if (employee.hasLoginAccount) {
    return (
      <Card title="Login account" className="lg:col-span-2">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <dl className="grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">Login email</dt>
              <dd className="mt-1 text-sm text-slate-900">{employee.loginEmail}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">Role</dt>
              <dd className="mt-1 text-sm text-slate-900">Employee</dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">Account status</dt>
              <dd className="mt-1">
                <StatusBadge isActive={employee.loginAccountIsActive} />
              </dd>
            </div>
          </dl>
          <Button type="button" variant="secondary" onClick={handleStatus} disabled={isUpdatingStatus}>
            {isUpdatingStatus ? 'Saving...' : employee.loginAccountIsActive ? 'Deactivate login' : 'Activate login'}
          </Button>
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Deactivating the login stops sign-in immediately. It does not change this person's employment status. Deleting the employee also removes the login.
        </p>
      </Card>
    )
  }

  return (
    <Card title="Create login account" className="lg:col-span-2">
      <p className="mb-4 text-sm text-slate-600">
        This creates an Employee login linked to this record. The role is always Employee, and the password is stored only as a hash.
      </p>
      <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2" noValidate>
        {formError && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2" role="alert">
            {formError}
          </p>
        )}
        <FormField label="Login email" htmlFor="loginEmail" required error={fieldErrors.email}>
          <input
            id="loginEmail"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass(fieldErrors.email)}
          />
        </FormField>
        <FormField label="Initial password" htmlFor="initialPassword" required error={fieldErrors.initialPassword} hint="Share this with the employee once. It is not shown again.">
          <PasswordField
            id="initialPassword"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            hasError={Boolean(fieldErrors.initialPassword)}
          />
        </FormField>
        <div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create employee login'}
          </Button>
        </div>
      </form>
    </Card>
  )
}

function inputClass(error) {
  const base =
    'block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2'
  return error
    ? `${base} border-red-400 focus:border-red-500 focus:ring-red-200`
    : `${base} border-slate-300 focus:border-blue-500 focus:ring-blue-200`
}
