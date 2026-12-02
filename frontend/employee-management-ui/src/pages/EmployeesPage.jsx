import { useCallback, useState } from 'react'
import { getDepartments } from '../api/departmentApi'
import { deleteEmployee, getEmployees } from '../api/employeeApi'
import EmployeeTable from '../components/employees/EmployeeTable.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import Icon from '../components/ui/Icon.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import useDebouncedValue from '../hooks/useDebouncedValue'
import useFetch from '../hooks/useFetch'
import useToast from '../hooks/useToast'
import { getErrorMessage } from '../utils/apiErrors'
import { inputClasses } from '../utils/formStyles'

export default function EmployeesPage() {
  const { showSuccess, showError } = useToast()

  // Filters. They are sent to the API, so searching/filtering happens in SQL Server.
  const [search, setSearch] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [status, setStatus] = useState('')
  const debouncedSearch = useDebouncedValue(search.trim(), 300)

  const [employeeToDelete, setEmployeeToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const hasFilters = debouncedSearch !== '' || departmentId !== '' || status !== ''

  // useCallback gives a new function only when a filter changes, which makes useFetch request again.
  const fetchEmployees = useCallback(
    () => getEmployees({ search: debouncedSearch, departmentId, isActive: status }),
    [debouncedSearch, departmentId, status],
  )
  const { data: employees, isLoading, error, reload } = useFetch(fetchEmployees)

  // Departments are only needed for the filter dropdown.
  const { data: departments, reload: reloadDepartments } = useFetch(getDepartments)

  const retry = () => {
    reload()
    reloadDepartments()
  }

  const clearFilters = () => {
    setSearch('')
    setDepartmentId('')
    setStatus('')
  }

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

  return (
    <>
      <PageHeader
        title="Employee Directory"
        subtitle="Search, filter and manage all employees."
        actions={
          <Button to="/employees/new">
            <Icon name="plus" className="h-4 w-4" />
            Add Employee
          </Button>
        }
      />

      <Card bodyClassName="">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className={`${inputClasses()} pl-9`}
              aria-label="Search employees"
            />
          </div>
          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className={`${inputClasses()} md:w-52`}
            aria-label="Filter by department"
          >
            <option value="">All departments</option>
            {(departments ?? []).map((department) => (
              <option key={department.id} value={department.id}>
                {department.departmentName}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`${inputClasses()} md:w-40`}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
          {hasFilters && (
            <Button variant="secondary" onClick={clearFilters}>
              Clear
            </Button>
          )}
        </div>

        {isLoading && <LoadingSpinner message="Loading employees..." />}
        {!isLoading && error && (
          <div className="p-4">
            <ErrorMessage message={error} onRetry={retry} />
          </div>
        )}
        {!isLoading && !error && employees.length === 0 && (
          <EmptyState
            title={hasFilters ? 'No employees match your filters' : 'No employees yet'}
            message={hasFilters ? 'Try a different search term or clear the filters.' : 'Add your first employee to get started.'}
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={clearFilters}>Clear filters</Button>
              ) : (
                <Button to="/employees/new">Add Employee</Button>
              )
            }
          />
        )}
        {!isLoading && !error && employees.length > 0 && (
          <>
            <EmployeeTable employees={employees} onDelete={setEmployeeToDelete} />
            <p className="border-t border-slate-200 px-6 py-3 text-xs text-slate-500">
              Showing {employees.length} {employees.length === 1 ? 'employee' : 'employees'}
            </p>
          </>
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
