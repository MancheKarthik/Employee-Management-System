import { Link } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'
import StatusBadge from '../ui/StatusBadge.jsx'
import EmployeeAvatar from './EmployeeAvatar.jsx'

const iconButton = 'rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100'

/**
 * Employee list table. "showDepartment" can be turned off when the table is already inside a department page.
 */
export default function EmployeeTable({ employees, onDelete, showDepartment = true }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr className="text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <th scope="col" className="px-6 py-3">ID</th>
            <th scope="col" className="px-6 py-3">Employee</th>
            <th scope="col" className="px-6 py-3">Phone</th>
            {showDepartment && <th scope="col" className="px-6 py-3">Department</th>}
            <th scope="col" className="px-6 py-3">Job Title</th>
            <th scope="col" className="px-6 py-3">Status</th>
            <th scope="col" className="px-6 py-3">Login</th>
            <th scope="col" className="px-6 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {employees.map((employee) => (
            <tr key={employee.id} className="hover:bg-slate-50">
              <td className="px-6 py-4 whitespace-nowrap text-slate-500">#{employee.id}</td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <EmployeeAvatar firstName={employee.firstName} lastName={employee.lastName} />
                  <div className="min-w-0">
                    <Link
                      to={`/employees/${employee.id}`}
                      className="block font-medium whitespace-nowrap text-slate-900 hover:text-blue-600"
                    >
                      {employee.fullName}
                    </Link>
                    <p className="text-xs text-slate-500">{employee.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-slate-600">{employee.phone}</td>
              {showDepartment && (
                <td className="px-6 py-4 whitespace-nowrap text-slate-600">{employee.departmentName}</td>
              )}
              <td className="px-6 py-4 text-slate-600">{employee.jobTitle}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <StatusBadge isActive={employee.isActive} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-xs">
                {!employee.hasLoginAccount && <span className="text-slate-400">None</span>}
                {employee.hasLoginAccount && employee.loginAccountIsActive && (
                  <span className="font-medium text-green-700">Enabled</span>
                )}
                {employee.hasLoginAccount && !employee.loginAccountIsActive && (
                  <span className="font-medium text-slate-500">Disabled</span>
                )}
              </td>
              <td className="px-6 py-4">
                <div className="flex justify-end gap-1">
                  <Link
                    to={`/employees/${employee.id}`}
                    className={`${iconButton} hover:text-blue-600`}
                    title="View details"
                    aria-label={`View ${employee.fullName}`}
                  >
                    <Icon name="eye" className="h-4 w-4" />
                  </Link>
                  <Link
                    to={`/employees/${employee.id}/edit`}
                    className={`${iconButton} hover:text-blue-600`}
                    title="Edit"
                    aria-label={`Edit ${employee.fullName}`}
                  >
                    <Icon name="edit" className="h-4 w-4" />
                  </Link>
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(employee)}
                      className={`${iconButton} hover:text-red-600`}
                      title="Delete"
                      aria-label={`Delete ${employee.fullName}`}
                    >
                      <Icon name="trash" className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
