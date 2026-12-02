import { getInitials } from '../../utils/formatters'

const sizes = {
  sm: 'h-9 w-9 text-xs',
  lg: 'h-20 w-20 text-2xl',
}

export default function EmployeeAvatar({ firstName, lastName, size = 'sm' }) {
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700 ${sizes[size]}`}>
      {getInitials(firstName, lastName)}
    </div>
  )
}
