import { createContext, useCallback, useContext, useState } from 'react'
import NotificationToast from '../components/ui/NotificationToast'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const push = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setToasts((list) => [...list, { id, message, type }])
    return id
  }, [])

  return (
    <ToastContext.Provider value={{ push, dismiss, success: (m) => push(m, 'success'), error: (m) => push(m, 'error') }}>
      {children}
      <NotificationToast toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast doit être utilisé dans ToastProvider')
  return ctx
}
