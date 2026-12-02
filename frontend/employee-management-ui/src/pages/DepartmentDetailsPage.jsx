import { useCallback, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getDepartment } from '../api/departmentApi'
import { deleteEmployee } from '../api/employeeApi'
import EmployeeTable from '../components/employees/EmployeeTable.jsx'
import BackLink from '../components/ui/BackLink.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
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

export default function DepartmentDetailsPage() {
  const { id } = useParams()
  const { showSuccess, showError } = useToast()
  const [employeeToDelete, setEmployeeToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchDepartment = useCallback(() => getDepartment(id), [id])
  const { data: department, isLoading, error, reload } = useFetch(fetchDepartment)

  const handleConfirmDelete = async () => {
    setIsDeleting(true)
    try {
      await deleteEmployee(employeeToDelete.id)
      showSuccess(`${employeeToDelete.fullName} was deleted.`)
      setEmployeeToDelete(null)
      reload()
    } catch (err) {
      showError(getErrorMessage(err))
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) return <LoadingSpinner message="Loading department..." />

  if (error) {
    return (
      <>
        <BackLink to="/departments" label="Back to departments" />
        <ErrorMessage message={error} onRetry={reload} />
      </>
    )
  }

  const activeCount = department.employees.filter((e) => e.isActive).length

  return (
    <>
      <BackLink to="/departments" label="Back to departments" />
      <PageHeader
        title={department.departmentName}
        subtitle={department.description || 'No description'}
        actions={
          <Button to="/employees/new">
            <Icon name="plus" className="h-4 w-4" />
            Add Employee
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total employees</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{department.employeeCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Active / Inactive</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {activeCount} <span className="text-slate-400">/</span> {department.employeeCount - activeCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Created</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{formatDate(department.createdAt)}</p>
        </div>
      </div>

      <Card title="Employees in this department" bodyClassName="">
        {department.employees.length === 0 ? (
          <EmptyState
            title="No employees in this department"
            message="This department can be deleted because no employees are assigned to it."
          />
        ) : (
          <EmployeeTable employees={department.employees} onDelete={setEmployeeToDelete} showDepartment={false} />
        )}
      </Card>

      <ConfirmDialog
        isOpen={employeeToDelete !== null}
        title="Delete employee"
        message={`Are you sure you want to delete ${employeeToDelete?.fullName}? This cannot be undone.${
          employeeToDelete?.hasLoginAccount ? ' Their login account will be removed as well.' : ''
        }`}
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setEmployeeToDelete(null)}
      />
    </>
  )
}
