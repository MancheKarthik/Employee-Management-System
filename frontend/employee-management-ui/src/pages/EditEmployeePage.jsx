import { useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getDepartments } from '../api/departmentApi'
import { getEmployee, updateEmployee } from '../api/employeeApi'
import EmployeeForm from '../components/employees/EmployeeForm.jsx'
import BackLink from '../components/ui/BackLink.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import useFetch from '../hooks/useFetch'
import useToast from '../hooks/useToast'
import { employeeToFormValues } from '../utils/employeeValidation'

export default function EditEmployeePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showSuccess } = useToast()

  // Load the employee and the department list at the same time.
  const fetchFormData = useCallback(() => Promise.all([getEmployee(id), getDepartments()]), [id])
  const { data, isLoading, error, reload } = useFetch(fetchFormData)
  const [employee, departments] = data ?? [null, []]

  const handleSubmit = async (payload) => {
    const updated = await updateEmployee(id, payload)
    showSuccess(`${updated.fullName} was updated successfully.`)
    navigate(`/employees/${id}`)
  }

  return (
    <>
      <BackLink to={`/employees/${id}`} label="Back to employee" />
      <PageHeader
        title="Edit Employee"
        subtitle={employee ? `Update the details for ${employee.fullName}.` : 'Update employee details.'}
      />

      {isLoading && <LoadingSpinner message="Loading employee..." />}
      {!isLoading && error && <ErrorMessage message={error} onRetry={reload} />}
      {!isLoading && !error && employee && (
        <EmployeeForm
          key={employee.id}
          initialValues={employeeToFormValues(employee)}
          departments={departments}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/employees/${id}`)}
          submitLabel="Save Changes"
        />
      )}
    </>
  )
}
