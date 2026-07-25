import React from 'react'

const statusStyles = {
  completed: 'bg-green-500/20 text-green-400 border-green-500/30',
  success: 'bg-green-500/20 text-green-400 border-green-500/30',
  failed: 'bg-red-500/20 text-red-400 border-red-500/30',
  in_progress: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  online: 'bg-green-500/20 text-green-400 border-green-500/30',
  offline: 'bg-red-500/20 text-red-400 border-red-500/30',
  warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
}

const StatusBadge = ({ status, label }) => (
  <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${statusStyles[status] || 'bg-slate-500/20 text-slate-400 border-slate-500/30'}`}>
    {label || status?.replace('_', ' ')}
  </span>
)

export default StatusBadge
