import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import PasswordField from '../components/auth/PasswordField.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import FormField from '../components/ui/FormField.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import { changePassword } from '../api/authApi'
import useToast from '../hooks/useToast'
import { getErrorMessage, getFieldErrors } from '../utils/apiErrors'

export default function ChangePasswordPage() {
  const { showSuccess } = useToast()
  const location = useLocation()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!currentPassword) nextErrors.currentPassword = 'Current password is required.'
    if (newPassword.length < 8 || newPassword.length > 72) {
      nextErrors.newPassword = 'New password must be between 8 and 72 characters.'
    }
    if (newPassword !== confirmPassword) nextErrors.confirmPassword = 'The new passwords do not match.'
    if (currentPassword && newPassword && currentPassword === newPassword) {
      nextErrors.newPassword = 'New password must be different from the current password.'
    }
    setFieldErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      await changePassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      showSuccess('Your password was changed.')
    } catch (err) {
      setFieldErrors(getFieldErrors(err))
      setFormError(getErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader title="Change password" subtitle="This updates the password for your own login only." />
      {location.state?.message && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">{location.state.message}</p>
      )}
      <Card className="max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {formError}
            </p>
          )}
          <FormField label="Current password" htmlFor="currentPassword" required error={fieldErrors.currentPassword}>
            <PasswordField
              id="currentPassword"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              autoComplete="current-password"
              hasError={Boolean(fieldErrors.currentPassword)}
            />
          </FormField>
          <FormField label="New password" htmlFor="newPassword" required error={fieldErrors.newPassword} hint="8 to 72 characters.">
            <PasswordField
              id="newPassword"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              hasError={Boolean(fieldErrors.newPassword)}
            />
          </FormField>
          <FormField label="Confirm new password" htmlFor="confirmPassword" required error={fieldErrors.confirmPassword}>
            <PasswordField
              id="confirmPassword"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              hasError={Boolean(fieldErrors.confirmPassword)}
            />
          </FormField>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Update password'}
          </Button>
        </form>
      </Card>
    </>
  )
}
