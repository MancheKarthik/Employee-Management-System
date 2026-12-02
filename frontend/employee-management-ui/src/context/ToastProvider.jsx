import { useCallback, useMemo, useRef, useState } from 'react'
import Icon from '../components/ui/Icon.jsx'
import { ToastContext } from './ToastContext.js'

const TOAST_DURATION_MS = 4000

const styles = {
  success: { box: 'border-green-200 bg-white', icon: 'text-green-600', iconName: 'check-circle' },
  error: { box: 'border-red-200 bg-white', icon: 'text-red-600', iconName: 'alert-circle' },
}

/**
 * Keeps a list of on-screen notifications and exposes showSuccess / showError to the whole app.
 */
export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(1)

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const show = useCallback(
    (type, message) => {
      const id = nextId.current++
      setToasts((current) => [...current, { id, type, message }])
      setTimeout(() => dismiss(id), TOAST_DURATION_MS)
    },
    [dismiss],
  )

  const value = useMemo(
    () => ({
      showSuccess: (message) => show('success', message),
      showError: (message) => show('error', message),
    }),
    [show],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed top-4 right-4 z-50 flex w-full max-w-sm flex-col gap-3">
        {toasts.map((toast) => {
          const style = styles[toast.type]
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-lg border p-4 shadow-lg ${style.box}`}
            >
              <Icon name={style.iconName} className={`mt-0.5 h-5 w-5 shrink-0 ${style.icon}`} />
              <p className="flex-1 text-sm text-slate-700">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Dismiss notification"
              >
                <Icon name="x" className="h-4 w-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
