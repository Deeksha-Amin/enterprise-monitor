import React, { useState, useEffect } from 'react'
import { api } from '../services/api'
import { FileText, Search, Download, Eye, Clock, FileCheck, AlertTriangle } from 'lucide-react'
import Modal from '../components/Modal'
import { formatDate } from '../utils/formatters'


const JobLogs = () => {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedLog, setSelectedLog] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchLogs()
  }, [search])

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const res = await api.getJobLogs({ search })
      setLogs(res.data.items || [])
    } catch (err) {
      console.error('Error fetching job logs:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleViewLog = async (logId) => {
    try {
      const res = await api.getJobLog(logId)
      setSelectedLog(res.data)
      setIsModalOpen(true)
    } catch (err) {
      console.error('Failed to view log:', err)
    }
  }

  const handleDownloadLog = async (logId, backupName) => {
    try {
      const response = await api.downloadJobLog(logId)
      const blob = new Blob([response.data], { type: 'text/plain' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${backupName}_log.txt`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      console.error('Failed to download log:', err)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <FileText className="w-8 h-8 text-blue-500" />
            <h1 className="text-3xl font-bold text-white">Backup Job Logs</h1>
          </div>
          <p className="text-slate-400 mt-1">Detailed execution history, file counts, timings, and trace outputs</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by backup name or log details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading execution logs...</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <FileText className="w-12 h-12 text-slate-600 mx-auto" />
            <p className="text-base font-semibold">No backup job logs found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/80 text-xs uppercase text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Log ID</th>
                  <th className="py-3.5 px-4 font-semibold">Backup Target</th>
                  <th className="py-3.5 px-4 font-semibold">Start Time</th>
                  <th className="py-3.5 px-4 font-semibold">End Time</th>
                  <th className="py-3.5 px-4 font-semibold">Duration</th>
                  <th className="py-3.5 px-4 font-semibold">Files Processed</th>
                  <th className="py-3.5 px-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/60">
                {logs.map((log) => {
                  const hasErrors = log.errors && log.errors.length > 0
                  return (
                    <tr key={log.id} className="hover:bg-slate-700/30 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-400">#{log.id}</td>
                      <td className="py-3.5 px-4 font-semibold text-white">
                        <div className="flex items-center space-x-2">
                          <span>{log.backup_name}</span>
                          {hasErrors && <AlertTriangle className="w-4 h-4 text-rose-400" />}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-400 font-mono">{log.start_time ? formatDate(log.start_time) : 'N/A'}</td>
                      <td className="py-3.5 px-4 text-xs text-slate-400 font-mono">{log.end_time ? formatDate(log.end_time) : 'N/A'}</td>

                      <td className="py-3.5 px-4 font-mono text-xs text-blue-400">
                        {log.duration_seconds ? `${log.duration_seconds.toFixed(2)}s` : '0s'}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-white">{log.files_processed}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleViewLog(log.id)}
                            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 text-xs font-medium transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                          <button
                            onClick={() => handleDownloadLog(log.id, log.backup_name)}
                            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-700 text-slate-200 hover:bg-slate-600 text-xs font-medium transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Log Detail Viewer Modal */}
      {selectedLog && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={`Job Log Output: ${selectedLog.backup_name}`}
        >
          <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-900 p-3 rounded-lg border border-slate-700">
              <div>
                <span className="text-slate-500 block">Start Time</span>
                <span className="text-white font-mono text-[11px]">{formatDate(selectedLog.start_time)}</span>
              </div>
              <div>
                <span className="text-slate-500 block">End Time</span>
                <span className="text-white font-mono text-[11px]">{formatDate(selectedLog.end_time)}</span>
              </div>

              <div>
                <span className="text-slate-500 block">Duration</span>
                <span className="text-blue-400 font-mono font-bold">{selectedLog.duration_seconds}s</span>
              </div>
              <div>
                <span className="text-slate-500 block">Files Processed</span>
                <span className="text-emerald-400 font-bold">{selectedLog.files_processed}</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase mb-1">Execution Trace Output</h4>
              <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-emerald-400 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
                {selectedLog.log_text || 'No trace text available.'}
              </pre>
            </div>

            {selectedLog.errors && selectedLog.errors.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-rose-400 uppercase mb-1">Reported Errors</h4>
                <div className="bg-rose-500/10 border border-rose-500/30 p-3 rounded-xl text-rose-300 text-xs font-mono space-y-1">
                  {selectedLog.errors.map((err, i) => (
                    <div key={i}>• {err}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}

export default JobLogs
