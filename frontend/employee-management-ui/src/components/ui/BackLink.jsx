import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

export default function BackLink({ to, label }) {
  return (
    <Link to={to} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800">
      <Icon name="arrow-left" className="h-4 w-4" />
      {label}
    </Link>
  )
}
