import { createContext } from 'react'

// Shared "channel" that lets any component show a notification. See ToastProvider.jsx and hooks/useToast.js.
export const ToastContext = createContext(null)
