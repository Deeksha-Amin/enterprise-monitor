import React, { useState, useEffect, useMemo } from 'react'
import BackupCard from '../components/BackupCard'
import ValidationSummary from '../components/ValidationSummary'
import EstimateCard from '../components/EstimateCard'
import RestoreWizard from '../components/RestoreWizard'
import RetentionModal from '../components/RetentionModal'
import ScheduleModal from '../components/ScheduleModal'
import ConfirmDialog from '../components/ConfirmDialog'
import { api } from '../services/api'
import { useToast } from '../context/ToastContext'
import { Database, Plus, RefreshCw, Calculator, ShieldCheck, Clock, Sliders, Layers, Search, Filter } from 'lucide-react'

const Backups = () => {
  const { showSuccess, showError } = useToast()
  const [backups, setBackups] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)

  // Creation state
  const [backupType, setBackupType] = useState('full')
  const [sourcePath, setSourcePath] = useState('')

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')

  // Validation & Estimation state
  const [validationResult, setValidationResult] = useState(null)
  const [validating, setValidating] = useState(false)
  const [estimationResult, setEstimationResult] = useState(null)
  const [estimating, setEstimating] = useState(false)

  // Deletion state
  const [backupToDelete, setBackupToDelete] = useState(null)
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)

  // Modals
  const [isRestoreOpen, setIsRestoreOpen] = useState(false)
  const [restoreInitialBackup, setRestoreInitialBackup] = useState(null)
  const [isRetentionOpen, setIsRetentionOpen] = useState(false)
  const [isScheduleOpen, setIsScheduleOpen] = useState(false)

  useEffect(() => {
    fetchBackups()
  }, [])

  const fetchBackups = async () => {
    try {
      const response = await api.getBackups()
      setBackups(response.data || [])
    } catch (error) {
      showError('Error fetching backups')
    } finally {
      setLoading(false)
    }
  }

  const filteredBackups = useMemo(() => {
    return backups.filter((b) => {
      const matchesSearch =
        !searchQuery.trim() ||
        (b.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.source_path || '').toLowerCase().includes(searchQuery.toLowerCase())

      const matchesType = filterType === 'all' || (b.backup_type || 'full').toLowerCase() === filterType.toLowerCase()
      const matchesStatus = filterStatus === 'all' || (b.status || '').toLowerCase() === filterStatus.toLowerCase()

      return matchesSearch && matchesType && matchesStatus
    })
  }, [backups, searchQuery, filterType, filterStatus])

  const handleValidateSource = async () => {
    if (!sourcePath.trim()) {
      showError('Source path is mandatory!')
      return
    }
    setValidating(true)
    try {
      const res = await api.validateSource(sourcePath.trim())
      setValidationResult(res.data)
      if (res.data.all_passed) {
        showSuccess('Pre-backup path validation passed cleanly!')
      } else {
        showError('Path validation checks failed')
      }
    } catch (err) {
      showError(err.response?.data?.error || 'Validation request failed')
    } finally {
      setValidating(false)
    }
  }

  const handleValidateBackup = async (backupId) => {
    try {
      const res = await api.validateBackup(backupId)
      setValidationResult(res.data)
      showSuccess(`Backup #${backupId} validation complete: ${res.data.summary}`)
    } catch (err) {
      showError('Backup validation failed')
    }
  }

  const handleEstimate = async () => {
    if (!sourcePath.trim()) {
      showError('Source path is mandatory!')
      return
    }
    setEstimating(true)
    try {
      const res = await api.estimateBackup(sourcePath.trim())
      setEstimationResult(res.data)
      showSuccess('Pre-backup size estimation calculated')
    } catch (err) {
      showError(err.response?.data?.error || 'Estimation request failed')
    } finally {
      setEstimating(false)
    }
  }

  const createBackup = async () => {
    if (!sourcePath.trim()) {
      showError('Source path is mandatory to create a backup!')
      return
    }
    setCreating(true)
    try {
      await api.createBackup({
        backup_type: backupType,
        source_path: sourcePath.trim(),
      })
      showSuccess(`${backupType.toUpperCase()} Backup started successfully!`)
      await fetchBackups()
    } catch (error) {
      showError(error.response?.data?.error || 'Error creating backup')
    } finally {
      setCreating(false)
    }
  }

  const handlePromptDelete = (backup) => {
    setBackupToDelete(backup)
    setIsDeleteConfirmOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!backupToDelete) return
    try {
      await api.deleteBackup(backupToDelete.id)
      showSuccess(`Backup "${backupToDelete.name}" deleted successfully`)
      await fetchBackups()
    } catch (err) {
      showError('Failed to delete backup')
    } finally {
      setBackupToDelete(null)
    }
  }

  const handleOpenRestore = (backup) => {
    setRestoreInitialBackup(backup)
    setIsRestoreOpen(true)
  }

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <Database className="w-8 h-8 text-blue-500" />
            <h1 className="text-3xl font-bold text-white">Enterprise Backups</h1>
          </div>
          <p className="text-slate-400 mt-1">
            Manage Full, Incremental, and Differential backups with retention & automated scheduling
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setIsScheduleOpen(true)}
            className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3.5 py-2 rounded-lg text-sm transition-colors"
          >
            <Clock className="w-4 h-4 text-purple-400" />
            <span>Schedules</span>
          </button>

          <button
            onClick={() => setIsRetentionOpen(true)}
            className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3.5 py-2 rounded-lg text-sm transition-colors"
          >
            <Sliders className="w-4 h-4 text-amber-400" />
            <span>Retention Policy</span>
          </button>

          <button
            onClick={fetchBackups}
            className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3.5 py-2 rounded-lg text-sm transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Creation & Actions Controls Bar */}
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 space-y-4 shadow-xl">
        <div className="flex items-center space-x-2 border-b border-slate-700/60 pb-3">
          <Layers className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold text-white">Create New Backup</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Backup Type</label>
            <select
              value={backupType}
              onChange={(e) => setBackupType(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white font-medium focus:outline-none focus:border-blue-500"
            >
              <option value="full">Full Backup (Entire Source)</option>
              <option value="incremental">Incremental (Changes since last backup)</option>
              <option value="differential">Differential (Changes since last Full)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Source Path <span className="text-rose-400 font-bold">*</span>
            </label>

            <input
              type="text"
              required={true}
              placeholder="e.g. /home/deeksha/enterprise-monitor/company_data"
              value={sourcePath}
              onChange={(e) => setSourcePath(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white font-mono focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex space-x-2">
            <button
              onClick={handleValidateSource}
              disabled={validating}
              className="flex items-center space-x-1.5 bg-slate-700/70 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{validating ? 'Validating...' : 'Validate Path'}</span>
            </button>

            <button
              onClick={handleEstimate}
              disabled={estimating}
              className="flex items-center space-x-1.5 bg-slate-700/70 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors"
            >
              <Calculator className="w-4 h-4 text-purple-400" />
              <span>{estimating ? 'Estimating...' : 'Estimate Size'}</span>
            </button>
          </div>

          <button
            onClick={createBackup}
            disabled={creating}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>{creating ? 'Processing...' : `Run ${backupType.toUpperCase()} Backup`}</span>
          </button>
        </div>
      </div>

      {/* Validation & Estimation Cards */}
      {estimationResult && <EstimateCard estimate={estimationResult} />}
      {validationResult && <ValidationSummary validation={validationResult} />}

      {/* Backup Cards Grid & Filters Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-bold text-white">Backup Repository Archives</h2>
            <span className="bg-slate-800 text-slate-300 text-xs font-bold px-2.5 py-0.5 rounded-full border border-slate-700">
              {filteredBackups.length}
            </span>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Live Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search backup name or path..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 w-48 sm:w-60"
              />
            </div>

            {/* Type Filter */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="full">Full Only</option>
              <option value="incremental">Incremental Only</option>
              <option value="differential">Differential Only</option>
            </select>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="in_progress">In Progress</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading backups...</div>
        ) : filteredBackups.length === 0 ? (
          <div className="text-center py-12 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <Database className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">
              {searchQuery || filterType !== 'all' || filterStatus !== 'all'
                ? 'No backups match your search filter criteria'
                : 'No backups available in repository'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBackups.map((backup) => (
              <BackupCard
                key={backup.id}
                backup={backup}
                onRestore={handleOpenRestore}
                onValidate={handleValidateBackup}
                onDelete={handlePromptDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <RestoreWizard
        isOpen={isRestoreOpen}
        onClose={() => setIsRestoreOpen(false)}
        initialBackup={restoreInitialBackup}
        onRestoreSuccess={fetchBackups}
      />

      <RetentionModal isOpen={isRetentionOpen} onClose={() => setIsRetentionOpen(false)} />

      <ScheduleModal isOpen={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} />

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Backup Confirmation"
        message={`Are you sure you want to permanently delete backup "${backupToDelete?.name}"? This operation removes all backed up data on disk.`}
        confirmText="Delete Backup"
        danger={true}
      />
    </div>
  )
}

export default Backups
