import { useState } from 'react'
import Icon from '../ui/Icon.jsx'
import { inputClasses } from '../../utils/formStyles'

/** Password box with a show/hide button. The value never goes into the page URL. */
export default function PasswordField({ id, value, onChange, autoComplete, hasError = false, placeholder = '' }) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <div className="relative">
      <input
        id={id}
        type={isVisible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={`${inputClasses(hasError)} pr-10`}
      />
      <button
        type="button"
        onClick={() => setIsVisible((current) => !current)}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
        aria-label={isVisible ? 'Hide password' : 'Show password'}
      >
        <Icon name={isVisible ? 'eye-off' : 'eye'} className="h-4 w-4" />
      </button>
    </div>
  )
}
