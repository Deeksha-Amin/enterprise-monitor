import React from 'react'
import { Database, Calendar, HardDrive, Download, ShieldCheck, FileText, Cpu, Percent, Trash2, Folder } from 'lucide-react'
import { api } from '../services/api'
import { formatDate } from '../utils/formatters'

const BackupCard = ({ backup, onRestore, onValidate, onViewLogs, onDelete }) => {


  const getStatusBadge = () => {
    switch (backup.status) {
      case 'completed':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Completed</span>
      case 'failed':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30">Failed</span>
      case 'in_progress':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse">In Progress</span>
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-700 text-slate-300">{backup.status}</span>
    }
  }

  const getTypeBadge = () => {
    const type = (backup.backup_type || 'full').toLowerCase()
    switch (type) {
      case 'incremental':
        return <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30">Incremental</span>
      case 'differential':
        return <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">Differential</span>
      default:
        return <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30">Full</span>
    }
  }

  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700 hover:border-slate-600 transition-all flex flex-col justify-between space-y-4">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-white text-base truncate max-w-[160px]">{backup.name}</h3>
          </div>
          <div className="flex items-center space-x-2">
            {getStatusBadge()}
            {onDelete && (
              <button
                onClick={() => onDelete(backup)}
                className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                title="Delete Backup"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2 mb-3">
          {getTypeBadge()}
          {backup.parent_backup_id && (
            <span className="text-[11px] text-slate-400">Parent: #{backup.parent_backup_id}</span>
          )}
        </div>

        <div className="space-y-2 text-xs text-slate-300 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-slate-400">
              <Calendar className="w-3.5 h-3.5" />
              <span>Created</span>
            </div>
            <span className="font-mono text-slate-200">{formatDate(backup.date)}</span>

          </div>

          <div className="flex items-center justify-between truncate gap-2">
            <div className="flex items-center space-x-2 text-slate-400 shrink-0">
              <Folder className="w-3.5 h-3.5" />
              <span>Source Path</span>
            </div>
            <span className="font-mono text-slate-300 truncate text-[11px]" title={backup.source_path}>
              {backup.source_path}
            </span>
          </div>


          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-slate-400">
              <HardDrive className="w-3.5 h-3.5" />
              <span>Raw Data Size</span>
            </div>
            <span className="font-semibold text-blue-400">{backup.original_size_formatted || backup.size}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-slate-400">
              <Cpu className="w-3.5 h-3.5" />
              <span>Compressed Size</span>
            </div>
            <span className="font-semibold text-emerald-400">{backup.compressed_size_formatted || '0 B'} ({backup.compression_ratio || '1.0'}x)</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-slate-400">
              <FileText className="w-3.5 h-3.5" />
              <span>File Count</span>
            </div>
            <span className="font-medium text-slate-200">
              {backup.file_count || 0} files {backup.changed_files > 0 ? `(${backup.changed_files} changed)` : ''}
            </span>
          </div>

          {backup.backup_type !== 'full' && (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-slate-400">
                <Percent className="w-3.5 h-3.5" />
                <span>Storage Saved</span>
              </div>
              <span className="font-medium text-purple-400">{backup.storage_saved_percent || 0}%</span>
            </div>
          )}
        </div>

      </div>

      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-700/60">
        <button
          onClick={() => onValidate && onValidate(backup.id)}
          className="flex items-center justify-center space-x-1.5 bg-slate-700/80 hover:bg-slate-700 text-slate-200 py-2 px-3 rounded-lg text-xs transition-colors"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
          <span>Validate</span>
        </button>

        {backup.status === 'completed' ? (
          <div className="flex space-x-1">
            <button
              onClick={() => onRestore && onRestore(backup)}
              className="flex-1 flex items-center justify-center space-x-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-2.5 rounded-lg text-xs transition-colors font-medium"
              title="1-Click Restore Wizard"
            >
              <span>Restore</span>
            </button>
            <button
              onClick={async () => {
                try {
                  const response = await api.downloadBackupArchive(backup.id)
                  const blob = new Blob([response.data], { type: 'application/zip' })
                  const url = window.URL.createObjectURL(blob)
                  const link = document.createElement('a')
                  link.href = url
                  link.setAttribute('download', `${backup.name}_archive.zip`)
                  document.body.appendChild(link)
                  link.click()
                  link.remove()
                  window.URL.revokeObjectURL(url)
                } catch (err) {
                  alert('Failed to download backup archive')
                }
              }}
              className="p-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs transition-colors"
              title="Download Archive (.zip)"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => onViewLogs && onViewLogs(backup.id)}
            className="flex items-center justify-center space-x-1.5 bg-slate-700/80 hover:bg-slate-700 text-slate-200 py-2 px-3 rounded-lg text-xs transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-amber-400" />
            <span>Job Logs</span>
          </button>
        )}
      </div>

    </div>
  )
}

export default BackupCard
