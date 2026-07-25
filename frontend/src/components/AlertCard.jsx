import React, { useState } from 'react'
import { AlertTriangle, CheckCircle, XCircle, Clock, Check } from 'lucide-react'
import { formatDate } from '../utils/formatters'

const AlertCard = ({ alert, onResolve }) => {

  const [resolving, setResolving] = useState(false)

  const getSeverityColor = () => {
    switch (alert.severity) {
      case 'critical':
        return 'bg-rose-500/10 border-rose-500/30 text-rose-300'
      case 'warning':
        return 'bg-amber-500/10 border-amber-500/30 text-amber-300'
      case 'info':
        return 'bg-blue-500/10 border-blue-500/30 text-blue-300'
      default:
        return 'bg-slate-800/80 border-slate-700 text-slate-300'
    }
  }

  const getSeverityBadge = () => {
    switch (alert.severity) {
      case 'critical':
        return <span className="bg-rose-500/20 text-rose-400 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Critical</span>
      case 'warning':
        return <span className="bg-amber-500/20 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Warning</span>
      default:
        return <span className="bg-blue-500/20 text-blue-400 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Info</span>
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

  const handleResolveClick = async () => {
    if (!onResolve) return
    setResolving(true)
    try {
      await onResolve(alert.id)
    } finally {
      setResolving(false)
    }
  }

  return (
    <div className={`p-4 rounded-xl border transition-all ${getSeverityColor()}`}>
      <div className="flex items-start justify-between space-x-3">
        <div className="flex items-start space-x-3 flex-1">
          <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <div className="flex-1 space-y-1">
            <div className="flex items-center space-x-2">
              <h4 className="font-bold text-sm text-white">{alert.title}</h4>
              {getSeverityBadge()}
            </div>
            <p className="text-xs opacity-90 leading-relaxed">{alert.message}</p>
            <p className="text-[11px] opacity-60 font-mono pt-1">{formatDate(alert.timestamp)}</p>

          </div>
        </div>

        {onResolve && (
          <button
            onClick={handleResolveClick}
            disabled={resolving}
            className="flex items-center space-x-1 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 px-3 py-1.5 rounded-lg transition-all shadow-sm hover:text-white"
          >
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            <span>{resolving ? 'Resolving...' : 'Resolve'}</span>
          </button>
        )}
      </div>
    </div>
  )
}

export default AlertCard
