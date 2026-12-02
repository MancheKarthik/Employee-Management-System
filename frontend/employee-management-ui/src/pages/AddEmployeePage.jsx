import { useNavigate } from 'react-router-dom'
import { getDepartments } from '../api/departmentApi'
import { createEmployee } from '../api/employeeApi'
import EmployeeForm from '../components/employees/EmployeeForm.jsx'
import BackLink from '../components/ui/BackLink.jsx'
import Button from '../components/ui/Button.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import useFetch from '../hooks/useFetch'
import useToast from '../hooks/useToast'
import { emptyEmployeeForm } from '../utils/employeeValidation'

export default function AddEmployeePage() {
  const navigate = useNavigate()
  const { showSuccess } = useToast()
  const { data: departments, isLoading, error, reload } = useFetch(getDepartments)

  const handleSubmit = async (payload) => {
    const created = await createEmployee(payload)
    showSuccess(`${created.fullName} was added successfully.`)
    navigate(`/employees/${created.id}`)
  }

  return (
    <>
      <BackLink to="/employees" label="Back to employees" />
      <PageHeader title="Add Employee" subtitle="Fill in the details below. Fields marked * are required." />

      {isLoading && <LoadingSpinner message="Loading form..." />}
      {!isLoading && error && <ErrorMessage message={error} onRetry={reload} />}
      {!isLoading && !error && departments.length === 0 && (
        <EmptyState
          icon="building"
          title="Create a department first"
          message="Every employee must belong to a department."
          action={<Button to="/departments">Go to Departments</Button>}
        />
      )}
      {!isLoading && !error && departments.length > 0 && (
        <EmployeeForm
          initialValues={emptyEmployeeForm}
          departments={departments}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/employees')}
          submitLabel="Add Employee"
        />
      )}
    </>
  )
}
