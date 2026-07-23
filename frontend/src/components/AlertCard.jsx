import React from 'react'
import { AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react'

const AlertCard = ({ alert }) => {
  const getSeverityColor = () => {
    switch (alert.severity) {
      case 'critical':
        return 'bg-red-500/10 border-red-500 text-red-400'
      case 'warning':
        return 'bg-yellow-500/10 border-yellow-500 text-yellow-400'
      case 'info':
        return 'bg-blue-500/10 border-blue-500 text-blue-400'
      default:
        return 'bg-slate-500/10 border-slate-500 text-slate-400'
    }
  }

  const getSeverityIcon = () => {
    switch (alert.severity) {
      case 'critical':
        return XCircle
      case 'warning':
        return AlertTriangle
      case 'info':
        return Clock
      default:
        return CheckCircle
    }
  }

  const Icon = getSeverityIcon()

  return (
    <div className={`p-4 rounded-lg border ${getSeverityColor()}`}>
      <div className="flex items-start space-x-3">
        <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <h4 className="font-semibold mb-1">{alert.title}</h4>
          <p className="text-sm opacity-80">{alert.message}</p>
          <p className="text-xs opacity-60 mt-2">{alert.timestamp}</p>
        </div>
      </div>
    </div>
  )
}

export default AlertCard
