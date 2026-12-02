import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteDepartment, getDepartments } from '../api/departmentApi'
import DepartmentFormModal from '../components/departments/DepartmentFormModal.jsx'
import Button from '../components/ui/Button.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import Icon from '../components/ui/Icon.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import useFetch from '../hooks/useFetch'
import useToast from '../hooks/useToast'
import { getErrorMessage } from '../utils/apiErrors'
import { formatDate } from '../utils/formatters'

export default function DepartmentsPage() {
  const { showSuccess, showError } = useToast()
  const { data: departments, isLoading, error, reload } = useFetch(getDepartments)

  // formState: null = closed, { department: null } = add, { department: {...} } = edit
  const [formState, setFormState] = useState(null)
  const [departmentToDelete, setDepartmentToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const closeForm = useCallback(() => setFormState(null), [])

  const handleSaved = () => {
    setFormState(null)
    reload()
  }

  const handleConfirmDelete = async () => {
    setIsDeleting(true)
    try {
      await deleteDepartment(departmentToDelete.id)
      showSuccess(`Department "${departmentToDelete.departmentName}" was deleted.`)
      reload()
    } catch (err) {
      // e.g. 409 Conflict: "Cannot delete ... because N employee(s) are assigned to it."
      showError(getErrorMessage(err))
    } finally {
      setIsDeleting(false)
      setDepartmentToDelete(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Departments"
        subtitle="Organise employees into departments."
        actions={
          <Button onClick={() => setFormState({ department: null })}>
            <Icon name="plus" className="h-4 w-4" />
            Add Department
          </Button>
        }
      />

      {isLoading && <LoadingSpinner message="Loading departments..." />}
      {!isLoading && error && <ErrorMessage message={error} onRetry={reload} />}
      {!isLoading && !error && departments.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white">
          <EmptyState
            icon="building"
            title="No departments yet"
            message="Create your first department to start adding employees."
            action={<Button onClick={() => setFormState({ department: null })}>Add Department</Button>}
          />
        </div>
      )}

      {!isLoading && !error && departments.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {departments.map((department) => (
            <div key={department.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                  <Icon name="building" className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/departments/${department.id}`}
                    className="font-semibold text-slate-900 hover:text-blue-600"
                  >
                    {department.departmentName}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500">Created {formatDate(department.createdAt)}</p>
                </div>
              </div>

              <p className="mt-4 flex-1 text-sm text-slate-600">
                {department.description || <span className="text-slate-400 italic">No description</span>}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
                  <Icon name="users" className="h-4 w-4 text-slate-400" />
                  {department.employeeCount} {department.employeeCount === 1 ? 'employee' : 'employees'}
                </span>
                <div className="flex gap-1">
                  <Link
                    to={`/departments/${department.id}`}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                    title="View employees"
                    aria-label={`View ${department.departmentName}`}
                  >
                    <Icon name="eye" className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setFormState({ department })}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                    title="Edit"
                    aria-label={`Edit ${department.departmentName}`}
                  >
                    <Icon name="edit" className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDepartmentToDelete(department)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-red-600"
                    title="Delete"
                    aria-label={`Delete ${department.departmentName}`}
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {formState && (
        <DepartmentFormModal
          key={formState.department?.id ?? 'new'}
          isOpen
          department={formState.department}
          onClose={closeForm}
          onSaved={handleSaved}
        />
      )}

      <ConfirmDialog
        isOpen={departmentToDelete !== null}
        title="Delete department"
        message={
          departmentToDelete?.employeeCount > 0
            ? `"${departmentToDelete.departmentName}" still has ${departmentToDelete.employeeCount} employee(s). The server will block this delete until they are moved to another department or removed.`
            : `Are you sure you want to delete "${departmentToDelete?.departmentName}"? This cannot be undone.`
        }
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDepartmentToDelete(null)}
      />
    </>
  )
}
