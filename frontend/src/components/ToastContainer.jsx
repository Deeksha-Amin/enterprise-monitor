import React from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

const ToastContainer = ({ toasts, removeToast }) => {
  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-3 max-w-md w-full">
      {toasts.map((toast) => {
        let bgColor = 'bg-slate-800 border-slate-700 text-white'
        let Icon = Info
        let iconColor = 'text-blue-400'

        if (toast.type === 'success') {
          bgColor = 'bg-slate-800 border-emerald-500/50 text-white'
          Icon = CheckCircle2
          iconColor = 'text-emerald-400'
        } else if (toast.type === 'error') {
          bgColor = 'bg-slate-800 border-rose-500/50 text-white'
          Icon = AlertCircle
          iconColor = 'text-rose-400'
        }

        return (
          <div
            key={toast.id}
            className={`flex items-center justify-between p-4 rounded-xl border shadow-xl backdrop-blur-md transition-all animate-slide-in ${bgColor}`}
          >
            <div className="flex items-center space-x-3">
              <Icon className={`w-5 h-5 flex-shrink-0 ${iconColor}`} />
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default ToastContainer
