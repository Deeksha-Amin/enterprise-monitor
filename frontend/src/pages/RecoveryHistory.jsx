import React, { useState, useEffect } from 'react'
import { api } from '../services/api'
import { useToast } from '../context/ToastContext'
import {
  RotateCcw,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  FileText,
  HelpCircle,
  Trash2,
} from 'lucide-react'
import Modal from '../components/Modal'
import RestoreWizard from '../components/RestoreWizard'
import ConfirmDialog from '../components/ConfirmDialog'
import { Link } from 'react-router-dom'
import { formatDate } from '../utils/formatters'


const RecoveryHistory = () => {
  const { showSuccess, showError } = useToast()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ total_pages: 1, total: 0 })

  // Error Diagnostic Modal State
  const [selectedFailedRecord, setSelectedFailedRecord] = useState(null)
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false)

  // Retry Restore Wizard State
  const [retryBackup, setRetryBackup] = useState(null)
  const [previousRecoveryId, setPreviousRecoveryId] = useState(null)
  const [isRestoreWizardOpen, setIsRestoreWizardOpen] = useState(false)

  // Delete Record State
  const [recordToDelete, setRecordToDelete] = useState(null)
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)

  useEffect(() => {
    fetchHistory()
  }, [search, statusFilter, page])

  const fetchHistory = async () => {
    setLoading(true)
    try {
      const res = await api.getRecoveryHistory({
        search,
        status: statusFilter,
        page,
        per_page: 10,
      })
      setHistory(res.data.items || [])
      setPagination({
        total_pages: res.data.total_pages || 1,
        total: res.data.total || 0,
      })
    } catch (err) {
      console.error('Error fetching recovery history:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDiagnostics = (item) => {
    setSelectedFailedRecord(item)
    setIsDiagnosticOpen(true)
  }

  const handleRetryRestore = async (backupId, recoveryId) => {
    try {
      const res = await api.getBackup(backupId)
      setRetryBackup(res.data)
      setPreviousRecoveryId(recoveryId)
      setIsRestoreWizardOpen(true)
    } catch (err) {
      showError('Failed to load backup for retry')
    }
  }

  const handlePromptDelete = (record) => {
    setRecordToDelete(record)
    setIsDeleteConfirmOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!recordToDelete) return
    try {
      await api.deleteRecoveryRecord(recordToDelete.id)
      showSuccess(`Recovery history record #${recordToDelete.id} deleted`)
      fetchHistory()
    } catch (err) {
      showError('Failed to delete recovery record')
    } finally {
      setRecordToDelete(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <RotateCcw className="w-8 h-8 text-blue-500" />
            <h1 className="text-3xl font-bold text-white">Recovery History & Diagnostics</h1>
          </div>
          <p className="text-slate-400 mt-1">Audit log of all system restore operations, error diagnostics, and recovery retries</p>
        </div>
      </div>

      {/* Guidance Banner for Failed Restores */}
      <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/80 flex items-start space-x-3 shadow-lg">
        <HelpCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 space-y-1">
          <p className="font-semibold text-white">What to do if a restore fails?</p>
          <p className="text-slate-400">
            Click on any <span className="text-rose-400 font-semibold">Failed</span> recovery row to inspect error diagnostics. Clicking <span className="text-emerald-400 font-semibold">Retry Restore</span> will launch the 4-step recovery wizard and automatically clear/delete the old failed restore entry from your history.
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by backup name or path..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Status Filter */}
        <div className="relative">
          <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500 appearance-none"
          >
            <option value="">All Statuses</option>
            <option value="success">Success Only</option>
            <option value="failed">Failed Only</option>
          </select>
        </div>

        {/* Info label */}
        <div className="flex items-center justify-end text-xs text-slate-400">
          Total recoveries logged: <span className="font-bold text-white ml-1">{pagination.total}</span>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading recovery history...</div>
        ) : history.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <RotateCcw className="w-12 h-12 text-slate-600 mx-auto" />
            <p className="text-base font-semibold">No recovery history found</p>
            <p className="text-xs text-slate-500">Restore operations will be recorded here automatically.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/80 text-xs uppercase text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Recovery ID</th>
                  <th className="py-3.5 px-4 font-semibold">Backup Name</th>
                  <th className="py-3.5 px-4 font-semibold">Backup Type</th>
                  <th className="py-3.5 px-4 font-semibold">Restore Path</th>
                  <th className="py-3.5 px-4 font-semibold">Restored At</th>
                  <th className="py-3.5 px-4 font-semibold">Files Restored</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/60">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-400">#{item.id}</td>
                    <td className="py-3.5 px-4 font-semibold text-white">{item.backup_name}</td>
                    <td className="py-3.5 px-4">
                      <span className="text-xs px-2 py-0.5 rounded uppercase font-mono bg-blue-500/20 text-blue-300">
                        {item.backup_type || 'full'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-300 max-w-xs truncate">
                      {item.restore_path}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-400 font-mono">{formatDate(item.restored_at)}</td>

                    <td className="py-3.5 px-4 font-semibold text-white">{item.files_restored}</td>
                    <td className="py-3.5 px-4">
                      {item.status === 'success' ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Success</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => handleOpenDiagnostics(item)}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30 transition-colors cursor-pointer"
                          title="Click to view failure diagnostics"
                        >
                          <XCircle className="w-3 h-3" />
                          <span>Failed (View Diagnostic)</span>
                        </button>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2">
                        {item.status === 'failed' ? (
                          <button
                            onClick={() => handleRetryRestore(item.backup_id, item.id)}
                            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 text-xs font-medium transition-colors"
                            title="Retry restore (will remove failed attempt record)"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Retry Restore</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleRetryRestore(item.backup_id, item.id)}
                            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-700/80 text-slate-300 hover:bg-slate-700 text-xs font-medium transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Re-Restore</span>
                          </button>
                        )}
                        <button
                          onClick={() => handlePromptDelete(item)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete Recovery Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {pagination.total_pages > 1 && (
          <div className="p-4 bg-slate-900/60 border-t border-slate-700 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Page {page} of {pagination.total_pages}
            </span>
            <div className="flex space-x-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="p-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white rounded-lg transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= pagination.total_pages}
                onClick={() => setPage(page + 1)}
                className="p-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white rounded-lg transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Failure Diagnostic Modal */}
      {selectedFailedRecord && (
        <Modal
          isOpen={isDiagnosticOpen}
          onClose={() => setIsDiagnosticOpen(false)}
          title={`Failure Diagnostics: ${selectedFailedRecord.backup_name}`}
        >
          <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
            <div className="p-4 bg-rose-500/10 rounded-xl border border-rose-500/30 flex items-start space-x-3">
              <AlertTriangle className="w-6 h-6 text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-rose-300 text-sm">Restore Failure Reason</h4>
                <p className="text-xs text-rose-200 font-mono mt-1">
                  {selectedFailedRecord.message || 'Unknown runtime error occurred during restoration.'}
                </p>
              </div>
            </div>

            <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-3 text-xs">
              <h4 className="font-semibold text-white text-sm">Recommended Action Plan</h4>
              <ul className="space-y-2 text-slate-300 list-disc list-inside">
                <li>
                  <span className="font-semibold text-white">Target Directory Permissions: </span>
                  Ensure write permissions exist for destination path <span className="font-mono text-blue-400">{selectedFailedRecord.restore_path}</span>.
                </li>
                <li>
                  <span className="font-semibold text-white">Validate Backup Integrity: </span>
                  Go to <Link to="/backups" className="text-blue-400 underline">Backups</Link> page and click "Validate" to check SHA-256 file checksums.
                </li>
                <li>
                  <span className="font-semibold text-white">System Diagnostics: </span>
                  Run diagnostic checks on <Link to="/troubleshooting" className="text-blue-400 underline">Troubleshooting</Link> page.
                </li>
              </ul>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <Link
                to="/job-logs"
                className="flex items-center space-x-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>View Job Logs</span>
              </Link>
              <button
                onClick={() => {
                  setIsDiagnosticOpen(false)
                  handleRetryRestore(selectedFailedRecord.backup_id, selectedFailedRecord.id)
                }}
                className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry Restore Now (Auto-Clears Failed Record)</span>
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Retry Restore Wizard Modal */}
      <RestoreWizard
        isOpen={isRestoreWizardOpen}
        onClose={() => {
          setIsRestoreWizardOpen(false)
          setPreviousRecoveryId(null)
        }}
        initialBackup={retryBackup}
        previousRecoveryId={previousRecoveryId}
        onRestoreSuccess={() => {
          setPreviousRecoveryId(null)
          fetchHistory()
        }}
      />

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Recovery Record"
        message={`Are you sure you want to remove recovery record #${recordToDelete?.id} (${recordToDelete?.backup_name}) from history?`}
        confirmText="Delete Record"
        danger={true}
      />
    </div>
  )
}

export default RecoveryHistory
