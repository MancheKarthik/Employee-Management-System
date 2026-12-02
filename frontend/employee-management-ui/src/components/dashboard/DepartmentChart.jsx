import { Link } from 'react-router-dom'
import EmptyState from '../ui/EmptyState.jsx'

/**
 * Horizontal bar chart built with plain divs: bar width = department count / largest count.
 * The dark part of each bar is active employees, the light part inactive employees.
 */
export default function DepartmentChart({ data }) {
  if (data.length === 0) {
    return <EmptyState icon="building" title="No departments yet" />
  }

  const maxCount = Math.max(1, ...data.map((item) => item.employeeCount))

  return (
    <div>
      <div className="mb-5 flex gap-5 text-xs text-slate-500">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" /> Active
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-blue-200" /> Inactive
        </span>
      </div>

      <ul className="space-y-4">
        {data.map((item) => {
          const activeWidth = (item.activeEmployeeCount / maxCount) * 100
          const inactiveWidth = ((item.employeeCount - item.activeEmployeeCount) / maxCount) * 100
          return (
            <li key={item.departmentId}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <Link to={`/departments/${item.departmentId}`} className="font-medium text-slate-700 hover:text-blue-600">
                  {item.departmentName}
                </Link>
                <span className="text-slate-500">
                  {item.employeeCount} {item.employeeCount === 1 ? 'employee' : 'employees'}
                </span>
              </div>
              <div
                className="flex h-3 overflow-hidden rounded-full bg-slate-100"
                role="img"
                aria-label={`${item.departmentName}: ${item.activeEmployeeCount} active, ${item.employeeCount - item.activeEmployeeCount} inactive`}
              >
                <div className="bg-blue-600" style={{ width: `${activeWidth}%` }} />
                <div className="bg-blue-200" style={{ width: `${inactiveWidth}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
