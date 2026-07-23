import React from 'react'
import { Server, Activity, CheckCircle, XCircle } from 'lucide-react'

const ServerCard = ({ server }) => {
  const getStatusColor = () => {
    switch (server.status) {
      case 'online':
        return 'text-green-500'
      case 'offline':
        return 'text-red-500'
      case 'warning':
        return 'text-yellow-500'
      default:
        return 'text-slate-400'
    }
  }

  const getStatusIcon = () => {
    switch (server.status) {
      case 'online':
        return CheckCircle
      case 'offline':
        return XCircle
      default:
        return Activity
    }
  }

  const StatusIcon = getStatusIcon()

  return (
    <div className="bg-slate-800 rounded-lg p-5 border border-slate-700 hover:border-slate-600 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <Server className="w-5 h-5 text-blue-500" />
          <h3 className="font-semibold">{server.name}</h3>
        </div>
        <StatusIcon className={`w-5 h-5 ${getStatusColor()}`} />
      </div>
      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-400">CPU</span>
            <span className="text-white">{server.cpu}%</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${server.cpu}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-400">Memory</span>
            <span className="text-white">{server.memory}%</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all"
              style={{ width: `${server.memory}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-400">Disk</span>
            <span className="text-white">{server.disk}%</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div
              className="bg-purple-500 h-2 rounded-full transition-all"
              style={{ width: `${server.disk}%` }}
            />
          </div>
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-4">IP: {server.ip}</p>
    </div>
  )
}

export default ServerCard
