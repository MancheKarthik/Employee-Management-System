import { useState } from 'react'
import { createDepartment, updateDepartment } from '../../api/departmentApi'
import useToast from '../../hooks/useToast'
import { getErrorMessage, getFieldErrors } from '../../utils/apiErrors'
import { inputClasses } from '../../utils/formStyles'
import Button from '../ui/Button.jsx'
import FormField from '../ui/FormField.jsx'
import Modal from '../ui/Modal.jsx'

function validateDepartment(values) {
  const errors = {}
  const name = values.departmentName.trim()
  if (!name) errors.departmentName = 'Department name is required.'
  else if (name.length < 2 || name.length > 100) errors.departmentName = 'Department name must be between 2 and 100 characters.'
  if (values.description.trim().length > 500) errors.description = 'Description cannot exceed 500 characters.'
  return errors
}

/**
 * Add/Edit department dialog. Pass "department" to edit, or null to create a new one.
 * Render it with a "key" so the form resets each time it opens.
 */
export default function DepartmentFormModal({ isOpen, department, onClose, onSaved }) {
  const { showSuccess, showError } = useToast()
  const isEditing = Boolean(department)
  const [values, setValues] = useState({
    departmentName: department?.departmentName ?? '',
    description: department?.description ?? '',
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationErrors = validateDepartment(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    const payload = {
      departmentName: values.departmentName.trim(),
      description: values.description.trim() || null,
    }

    setIsSubmitting(true)
    try {
      const saved = isEditing ? await updateDepartment(department.id, payload) : await createDepartment(payload)
      showSuccess(`Department "${saved.departmentName}" was ${isEditing ? 'updated' : 'created'}.`)
      onSaved()
    } catch (err) {
      const fieldErrors = getFieldErrors(err)
      if (err.response?.status === 409) fieldErrors.departmentName = getErrorMessage(err)
      setErrors(fieldErrors)
      showError(getErrorMessage(err))
      setIsSubmitting(false)
    }
  }

  return (
    <Modal isOpen={isOpen} title={isEditing ? 'Edit Department' : 'Add Department'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormField label="Department name" htmlFor="departmentName" required error={errors.departmentName}>
          <input
            id="departmentName"
            name="departmentName"
            type="text"
            maxLength={100}
            value={values.departmentName}
            onChange={handleChange}
            className={inputClasses(Boolean(errors.departmentName))}
            autoFocus
          />
        </FormField>
        <FormField label="Description" htmlFor="description" error={errors.description}>
          <textarea
            id="description"
            name="description"
            rows={3}
            maxLength={500}
            value={values.description}
            onChange={handleChange}
            className={inputClasses(Boolean(errors.description))}
          />
        </FormField>
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Department'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
