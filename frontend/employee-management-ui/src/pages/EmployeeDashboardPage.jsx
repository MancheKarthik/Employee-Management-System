import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyProfile, updateMyProfile } from '../api/profileApi'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import FormField from '../components/ui/FormField.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import useAuth from '../hooks/useAuth'
import useFetch from '../hooks/useFetch'
import useToast from '../hooks/useToast'
import { getErrorMessage, getFieldErrors } from '../utils/apiErrors'
import { formatDate } from '../utils/formatters'
import { inputClasses } from '../utils/formStyles'
import { validatePersonalInfo } from '../utils/employeeValidation'

function DetailItem({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{children || '-'}</dd>
    </div>
  )
}

export default function EmployeeDashboardPage() {
  const { user } = useAuth()
  const { showSuccess } = useToast()
  const fetchProfile = useCallback(() => getMyProfile(), [])
  const { data: profile, isLoading, error, reload } = useFetch(fetchProfile)
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const startEditing = () => {
    setPhone(profile.phone)
    setAddress(profile.address ?? '')
    setFieldErrors({})
    setFormError('')
    setIsEditing(true)
  }

  const handleSave = async (event) => {
    event.preventDefault()
    const nextErrors = validatePersonalInfo({ phone, address })
    setFieldErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setIsSaving(true)
    try {
      await updateMyProfile({ phone: phone.trim(), address: address.trim() })
      showSuccess('Your contact details were updated.')
      setIsEditing(false)
      reload()
    } catch (err) {
      setFieldErrors(getFieldErrors(err))
      setFormError(getErrorMessage(err))
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) return <LoadingSpinner message="Loading your profile..." />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  const loginEmail = user?.email
  const showLoginEmail = loginEmail && loginEmail !== profile.email

  return (
    <>
      <PageHeader
        title={`Welcome, ${profile.firstName}`}
        subtitle="This is your own employee record. Salary and employment details can only be changed by HR."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="My profile">
          <dl className="grid gap-5 sm:grid-cols-2">
            <DetailItem label="Employee ID">#{profile.id}</DetailItem>
            <DetailItem label="Name">{profile.fullName}</DetailItem>
            <DetailItem label="Email">{profile.email}</DetailItem>
            {showLoginEmail && <DetailItem label="Login email">{loginEmail}</DetailItem>}
            <DetailItem label="Phone">{profile.phone}</DetailItem>
            <DetailItem label="Address">{profile.address}</DetailItem>
            <DetailItem label="Department">{profile.departmentName}</DetailItem>
            <DetailItem label="Job title">{profile.jobTitle}</DetailItem>
            <DetailItem label="Hire date">{formatDate(profile.hireDate)}</DetailItem>
            <DetailItem label="Employment status">
              <StatusBadge isActive={profile.isActive} />
            </DetailItem>
          </dl>
        </Card>

        <Card
          title="Personal information"
          actions={
            !isEditing && (
              <button type="button" onClick={startEditing} className="text-sm font-medium text-blue-600 hover:text-blue-700">
                Edit
              </button>
            )
          }
        >
          {!isEditing && (
            <p className="text-sm text-slate-600">
              You can update your phone number and address. Job title, department, hire date, salary and status stay with HR.
            </p>
          )}

          {isEditing && (
            <form onSubmit={handleSave} className="space-y-4" noValidate>
              {formError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                  {formError}
                </p>
              )}
              <FormField label="Phone" htmlFor="phone" required error={fieldErrors.phone}>
                <input
                  id="phone"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className={inputClasses(Boolean(fieldErrors.phone))}
                />
              </FormField>
              <FormField label="Address" htmlFor="address" error={fieldErrors.address}>
                <textarea
                  id="address"
                  rows={3}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  className={inputClasses(Boolean(fieldErrors.address))}
                />
              </FormField>
              <div className="flex gap-3">
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save changes'}
                </Button>
                <Button type="button" variant="secondary" onClick={() => setIsEditing(false)} disabled={isSaving}>
                  Cancel
                </Button>
              </div>
            </form>
          )}

          <p className="mt-4 text-sm text-slate-500">
            <Link to="/account/password" className="font-medium text-blue-600 hover:text-blue-700">
              Change your password
            </Link>
          </p>
        </Card>
      </div>
    </>
  )
}
