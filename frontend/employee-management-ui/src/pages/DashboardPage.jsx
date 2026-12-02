import { Link } from 'react-router-dom'
import { getDashboard } from '../api/dashboardApi'
import DepartmentChart from '../components/dashboard/DepartmentChart.jsx'
import StatCard from '../components/dashboard/StatCard.jsx'
import EmployeeAvatar from '../components/employees/EmployeeAvatar.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import Icon from '../components/ui/Icon.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import useFetch from '../hooks/useFetch'
import { formatDateTime } from '../utils/formatters'

export default function DashboardPage() {
  const { data: dashboard, isLoading, error, reload } = useFetch(getDashboard)

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your organisation's workforce."
        actions={
          <Button to="/employees/new">
            <Icon name="plus" className="h-4 w-4" />
            Add Employee
          </Button>
        }
      />

      {isLoading && <LoadingSpinner message="Loading dashboard..." />}
      {!isLoading && error && <ErrorMessage message={error} onRetry={reload} />}

      {!isLoading && !error && dashboard && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Employees" value={dashboard.totalEmployees} icon="users" color="blue" />
            <StatCard label="Active Employees" value={dashboard.activeEmployees} icon="user-check" color="green" />
            <StatCard label="Inactive Employees" value={dashboard.inactiveEmployees} icon="user-x" color="slate" />
            <StatCard label="Departments" value={dashboard.totalDepartments} icon="building" color="indigo" />
          </div>

          <div className="grid gap-6 xl:grid-cols-5">
            <Card title="Employees by Department" className="xl:col-span-2">
              <DepartmentChart data={dashboard.employeesByDepartment} />
            </Card>

            <Card
              title="Recently Added Employees"
              className="xl:col-span-3"
              bodyClassName=""
              actions={
                <Link to="/employees" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                  View all
                </Link>
              }
            >
              {dashboard.recentEmployees.length === 0 ? (
                <EmptyState title="No employees yet" message="Employees you add will appear here." />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {dashboard.recentEmployees.map((employee) => (
                    <li key={employee.id}>
                      <Link
                        to={`/employees/${employee.id}`}
                        className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50"
                      >
                        <EmployeeAvatar firstName={employee.firstName} lastName={employee.lastName} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-900">{employee.fullName}</p>
                          <p className="truncate text-xs text-slate-500">
                            {employee.jobTitle} · {employee.departmentName}
                          </p>
                        </div>
                        <div className="hidden text-right sm:block">
                          <StatusBadge isActive={employee.isActive} />
                          <p className="mt-1 text-xs text-slate-400">Added {formatDateTime(employee.createdAt)}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}
    </>
  )
}
