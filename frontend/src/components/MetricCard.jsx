import React from 'react'
import { Cpu, MemoryStick, HardDrive, Activity } from 'lucide-react'

const MetricCard = ({ title, value, unit, icon: Icon, trend }) => {
  const getTrendColor = () => {
    if (trend === 'up') return 'text-red-500'
    if (trend === 'down') return 'text-green-500'
    return 'text-slate-400'
  }

  const getIcon = () => {
    if (Icon) return Icon
    switch (title.toLowerCase()) {
      case 'cpu':
        return Cpu
      case 'memory':
        return MemoryStick
      case 'disk':
        return HardDrive
      default:
        return Activity
    }
  }

  const DisplayIcon = getIcon()

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-400 text-sm font-medium">{title}</h3>
        <DisplayIcon className="w-5 h-5 text-blue-500" />
      </div>
      <div className="flex items-baseline space-x-2">
        <span className="text-3xl font-bold text-white">{value}</span>
        <span className="text-slate-400">{unit}</span>
      </div>
      {trend && (
        <div className={`mt-2 text-sm ${getTrendColor()}`}>
          {trend === 'up' ? '↑' : '↓'} {trend === 'up' ? 'Increasing' : 'Decreasing'}
        </div>
      )}
    </div>
  )
}

export default MetricCard
