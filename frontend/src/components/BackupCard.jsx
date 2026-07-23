import React from 'react'
import { Database, Calendar, HardDrive, Download } from 'lucide-react'

const BackupCard = ({ backup }) => {
  const getStatusColor = () => {
    switch (backup.status) {
      case 'completed':
        return 'text-green-500'
      case 'failed':
        return 'text-red-500'
      case 'in_progress':
        return 'text-yellow-500'
      default:
        return 'text-slate-400'
    }
  }

  return (
    <div className="bg-slate-800 rounded-lg p-5 border border-slate-700 hover:border-slate-600 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <Database className="w-5 h-5 text-blue-500" />
          <h3 className="font-semibold">{backup.name}</h3>
        </div>
        <span className={`text-sm font-medium ${getStatusColor()}`}>
          {backup.status.replace('_', ' ')}
        </span>
      </div>
      <div className="space-y-2 text-sm text-slate-400">
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4" />
          <span>{backup.date}</span>
        </div>
        <div className="flex items-center space-x-2">
          <HardDrive className="w-4 h-4" />
          <span>{backup.size}</span>
        </div>
      </div>
      {backup.status === 'completed' && (
        <button className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors">
          <Download className="w-4 h-4" />
          <span>Restore</span>
        </button>
      )}
    </div>
  )
}

export default BackupCard
