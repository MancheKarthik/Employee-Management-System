import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteEmployee, getEmployee } from '../api/employeeApi'
import EmployeeAccountCard from '../components/employees/EmployeeAccountCard.jsx'
import EmployeeAvatar from '../components/employees/EmployeeAvatar.jsx'
import BackLink from '../components/ui/BackLink.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import Icon from '../components/ui/Icon.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import useFetch from '../hooks/useFetch'
import useToast from '../hooks/useToast'
import { getErrorMessage } from '../utils/apiErrors'
import { formatCurrency, formatDate, formatDateTime, yearsSince } from '../utils/formatters'

function DetailItem({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{children || '-'}</dd>
    </div>
  )
}

export default function EmployeeDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showSuccess, showError } = useToast()
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchEmployee = useCallback(() => getEmployee(id), [id])
  const { data: employee, isLoading, error, reload } = useFetch(fetchEmployee)

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await deleteEmployee(id)
      showSuccess(`${employee.fullName} was deleted.`)
      navigate('/employees')
    } catch (err) {
      showError(getErrorMessage(err))
      setIsDeleting(false)
      setIsConfirmOpen(false)
    }
  }

  if (isLoading) return <LoadingSpinner message="Loading employee..." />

  if (error) {
    return (
      <>
        <BackLink to="/employees" label="Back to employees" />
        <ErrorMessage message={error} onRetry={reload} />
      </>
    )
  }

  const age = yearsSince(employee.dateOfBirth)
  const yearsOfService = yearsSince(employee.hireDate)

  return (
    <>
      <BackLink to="/employees" label="Back to employees" />

      {/* Profile header */}
      <div className="mb-6 flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <EmployeeAvatar firstName={employee.firstName} lastName={employee.lastName} size="lg" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-900">{employee.fullName}</h1>
            <StatusBadge isActive={employee.isActive} />
          </div>
          <p className="mt-1 text-slate-600">{employee.jobTitle}</p>
          <p className="mt-1 text-sm text-slate-500">
            Employee #{employee.id} ·{' '}
            <Link to={`/departments/${employee.departmentId}`} className="text-blue-600 hover:text-blue-700">
              {employee.departmentName}
            </Link>
          </p>
        </div>
        <div className="flex gap-3">
          <Button to={`/employees/${employee.id}/edit`}>
            <Icon name="edit" className="h-4 w-4" />
            Edit
          </Button>
          <Button variant="secondary" onClick={() => setIsConfirmOpen(true)} className="text-red-600 hover:text-red-700">
            <Icon name="trash" className="h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Contact Information">
          <dl className="space-y-5">
            <DetailItem label="Email">
              <a href={`mailto:${employee.email}`} className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700">
                <Icon name="mail" className="h-4 w-4" />
                {employee.email}
              </a>
            </DetailItem>
            <DetailItem label="Phone">
              <span className="inline-flex items-center gap-2">
                <Icon name="phone" className="h-4 w-4 text-slate-400" />
                {employee.phone}
              </span>
            </DetailItem>
            <DetailItem label="Address">
              {employee.address && (
                <span className="inline-flex items-start gap-2">
                  <Icon name="map-pin" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  {employee.address}
                </span>
              )}
            </DetailItem>
          </dl>
        </Card>

        <Card title="Personal Information">
          <dl className="grid gap-5 sm:grid-cols-2">
            <DetailItem label="First name">{employee.firstName}</DetailItem>
            <DetailItem label="Last name">{employee.lastName}</DetailItem>
            <DetailItem label="Gender">{employee.gender}</DetailItem>
            <DetailItem label="Date of birth">
              {formatDate(employee.dateOfBirth)} {age !== null && <span className="text-slate-500">({age} years)</span>}
            </DetailItem>
          </dl>
        </Card>

        <Card title="Employment Details" className="lg:col-span-2">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <DetailItem label="Job title">{employee.jobTitle}</DetailItem>
            <DetailItem label="Department">{employee.departmentName}</DetailItem>
            <DetailItem label="Annual salary">{formatCurrency(employee.salary)}</DetailItem>
            <DetailItem label="Status">{employee.isActive ? 'Active' : 'Inactive'}</DetailItem>
            <DetailItem label="Hire date">{formatDate(employee.hireDate)}</DetailItem>
            <DetailItem label="Years of service">
              {yearsOfService < 1 ? 'Less than a year' : `${yearsOfService} ${yearsOfService === 1 ? 'year' : 'years'}`}
            </DetailItem>
            <DetailItem label="Record created">{formatDateTime(employee.createdAt)}</DetailItem>
            <DetailItem label="Employee ID">#{employee.id}</DetailItem>
          </dl>
        </Card>

        <EmployeeAccountCard employee={employee} onChanged={reload} />
      </div>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        title="Delete employee"
        message={`Are you sure you want to delete ${employee.fullName}? This cannot be undone.${
          employee.hasLoginAccount ? ' Their login account will be removed as well.' : ''
        }`}
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  )
}
