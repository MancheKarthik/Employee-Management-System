import { useState } from 'react'
import useToast from '../../hooks/useToast'
import { getErrorMessage, getFieldErrors } from '../../utils/apiErrors'
import {
  GENDER_OPTIONS,
  formValuesToPayload,
  validateEmployee,
} from '../../utils/employeeValidation'
import { inputClasses } from '../../utils/formStyles'
import { todayIsoDate } from '../../utils/formatters'
import Button from '../ui/Button.jsx'
import Card from '../ui/Card.jsx'
import FormField from '../ui/FormField.jsx'

/**
 * Shared form for "Add Employee" and "Edit Employee".
 * The parent page passes onSubmit, which calls the API. If the API rejects the data,
 * the error messages are shown next to the matching fields.
 */
export default function EmployeeForm({ initialValues, departments, onSubmit, onCancel, submitLabel }) {
  const { showError } = useToast()
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const today = todayIsoDate()

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    // Clear a field's error as soon as the user edits it.
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const validationErrors = validateEmployee(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      showError('Please correct the highlighted fields.')
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit(formValuesToPayload(values))
    } catch (err) {
      const fieldErrors = getFieldErrors(err)
      // 409 Conflict from the API means the email is already used by someone else.
      if (err.response?.status === 409) fieldErrors.email = getErrorMessage(err)
      setErrors(fieldErrors)
      showError(getErrorMessage(err))
      setIsSubmitting(false)
    }
  }

  const field = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    className: inputClasses(Boolean(errors[name])),
    'aria-invalid': Boolean(errors[name]),
  })

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Card title="Personal Information">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="First name" htmlFor="firstName" required error={errors.firstName}>
            <input type="text" maxLength={50} autoComplete="given-name" {...field('firstName')} />
          </FormField>
          <FormField label="Last name" htmlFor="lastName" required error={errors.lastName}>
            <input type="text" maxLength={50} autoComplete="family-name" {...field('lastName')} />
          </FormField>
          <FormField label="Gender" htmlFor="gender" required error={errors.gender}>
            <select {...field('gender')}>
              <option value="">Select gender</option>
              {GENDER_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Date of birth" htmlFor="dateOfBirth" required error={errors.dateOfBirth}>
            <input type="date" max={today} {...field('dateOfBirth')} />
          </FormField>
        </div>
      </Card>

      <Card title="Contact Details">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Email" htmlFor="email" required error={errors.email}>
            <input type="email" maxLength={100} autoComplete="email" placeholder="name@company.com" {...field('email')} />
          </FormField>
          <FormField label="Phone" htmlFor="phone" required error={errors.phone} hint="e.g. +91 98765 43210">
            <input type="tel" maxLength={20} autoComplete="tel" {...field('phone')} />
          </FormField>
          <FormField label="Address" htmlFor="address" error={errors.address} className="sm:col-span-2">
            <textarea rows={3} maxLength={250} {...field('address')} />
          </FormField>
        </div>
      </Card>

      <Card title="Employment Details">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Job title" htmlFor="jobTitle" required error={errors.jobTitle}>
            <input type="text" maxLength={100} {...field('jobTitle')} />
          </FormField>
          <FormField label="Department" htmlFor="departmentId" required error={errors.departmentId}>
            <select {...field('departmentId')}>
              <option value="">Select department</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.departmentName}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Annual salary (INR)" htmlFor="salary" required error={errors.salary}>
            <input type="number" min={1} step="0.01" inputMode="decimal" {...field('salary')} />
          </FormField>
          <FormField label="Hire date" htmlFor="hireDate" required error={errors.hireDate}>
            <input type="date" max={today} {...field('hireDate')} />
          </FormField>
          <div className="sm:col-span-2">
            <label htmlFor="isActive" className="flex cursor-pointer items-center gap-3">
              <input
                id="isActive"
                name="isActive"
                type="checkbox"
                checked={values.isActive}
                onChange={handleChange}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-slate-700">Active employee</span>
            </label>
            <p className="mt-1 ml-7 text-xs text-slate-500">Uncheck for employees who have left or are on long-term leave.</p>
          </div>
        </div>
      </Card>

      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
