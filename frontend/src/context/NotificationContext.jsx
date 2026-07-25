import React, { createContext, useContext, useState, useCallback } from 'react'
import { CheckCircle, XCircle, Info, X } from 'lucide-react'

const NotificationContext = createContext(null)

export const useNotification = () => {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotification must be used within NotificationProvider')
  return ctx
}

const icons = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
}

const colors = {
  success: 'border-green-500 bg-green-500/10 text-green-400',
  error: 'border-red-500 bg-red-500/10 text-red-400',
  info: 'border-blue-500 bg-blue-500/10 text-blue-400',
}

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([])

  const notify = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now()
    setNotifications((prev) => [...prev, { id, message, type }])
    if (duration > 0) {
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id))
      }, duration)
    }
  }, [])

  const success = useCallback((msg) => notify(msg, 'success'), [notify])
  const error = useCallback((msg) => notify(msg, 'error'), [notify])
  const info = useCallback((msg) => notify(msg, 'info'), [notify])

  const dismiss = (id) => setNotifications((prev) => prev.filter((n) => n.id !== id))

  return (
    <NotificationContext.Provider value={{ notify, success, error, info }}>
      {children}
      <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
        {notifications.map((n) => {
          const Icon = icons[n.type]
          return (
            <div
              key={n.id}
              className={`flex items-start gap-3 p-4 rounded-lg border shadow-lg backdrop-blur-sm ${colors[n.type]}`}
            >
              <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-white flex-1">{n.message}</p>
              <button onClick={() => dismiss(n.id)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          )
        })}
      </div>
    </NotificationContext.Provider>
  )
}
