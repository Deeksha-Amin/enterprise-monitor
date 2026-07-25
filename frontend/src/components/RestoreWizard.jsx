import React, { useState, useEffect } from 'react'
import Modal from './Modal'
import { api } from '../services/api'
import { useToast } from '../context/ToastContext'
import {
  CheckCircle2,
  ChevronRight,
  Folder,
  File,
  RotateCcw,
  ShieldCheck,
  Database,
  Check,
} from 'lucide-react'

const RestoreWizard = ({
  isOpen,
  onClose,
  initialBackup = null,
  previousRecoveryId = null,
  onRestoreSuccess,
}) => {
  const { showSuccess, showError } = useToast()
  const [step, setStep] = useState(initialBackup ? 2 : 1)
  const [backups, setBackups] = useState([])
  const [selectedBackup, setSelectedBackup] = useState(initialBackup)
  const [backupContents, setBackupContents] = useState(null)
  const [loadingContents, setLoadingContents] = useState(false)
  const [restoreType, setRestoreType] = useState('full') // 'full' or 'partial'
  const [selectedFiles, setSelectedFiles] = useState([])
  const [restorePath, setRestorePath] = useState('')
  const [restoring, setRestoring] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setRestoreType('full')
      setSelectedFiles([])
      fetchBackups()

      if (initialBackup) {
        setSelectedBackup(initialBackup)
        setRestorePath(initialBackup.source_path || '')
        setStep(2) // Directly start on Select Files when backup is pre-selected!
      } else {
        setSelectedBackup(null)
        setRestorePath('')
        setStep(1)
      }
    }
  }, [isOpen, initialBackup])

  useEffect(() => {
    if (selectedBackup?.id && step >= 2) {
      loadContents(selectedBackup.id)
    }
  }, [selectedBackup, step])

  const fetchBackups = async () => {
    try {
      const res = await api.getBackups()
      const completed = res.data.filter((b) => b.status === 'completed')
      setBackups(completed)
      if (!selectedBackup && completed.length > 0) {
        const defaultB = completed[0]
        setSelectedBackup(defaultB)
        setRestorePath(defaultB.source_path || '')
      }
    } catch (err) {
      showError('Failed to load completed backups')
    }
  }

  const loadContents = async (backupId) => {
    setLoadingContents(true)
    try {
      const res = await api.getBackupContents(backupId)
      setBackupContents(res.data)
      if (res.data?.files) {
        setSelectedFiles(res.data.files.map((f) => f.path))
      }
    } catch (err) {
      showError('Failed to load backup contents preview')
    } finally {
      setLoadingContents(false)
    }
  }

  const handleSelectBackup = (b) => {
    setSelectedBackup(b)
    if (b?.source_path) {
      setRestorePath(b.source_path)
    }
  }

  const toggleFileSelection = (path) => {
    setSelectedFiles((prev) =>
      prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path]
    )
  }

  const handleExecuteRestore = async () => {
    if (!selectedBackup) return
    setRestoring(true)
    try {
      const payload = {
        restore_path: restorePath.trim() || undefined,
        restore_type: restoreType === 'full' ? 'full' : (selectedFiles.length === 1 ? 'single' : 'folder'),
        selected_files: restoreType === 'partial' ? selectedFiles : null,
        previous_recovery_id: previousRecoveryId || selectedBackup?.previous_recovery_id || undefined,
      }
      const res = await api.restoreBackup(selectedBackup.id, payload)
      showSuccess(`Restore completed successfully: ${res.data.files_restored} files restored`)
      if (onRestoreSuccess) onRestoreSuccess()
      onClose()
    } catch (err) {
      showError(err.response?.data?.error || 'Restore failed')
    } finally {
      setRestoring(false)
    }
  }

  // Steps definition: Skip Step 1 in title bar if initialBackup was pre-selected
  const stepsList = initialBackup
    ? [
        { num: 2, label: 'Select Files' },
        { num: 3, label: 'Target Location' },
        { num: 4, label: 'Confirm' },
      ]
    : [
        { num: 1, label: 'Choose Backup' },
        { num: 2, label: 'Select Files' },
        { num: 3, label: 'Target Location' },
        { num: 4, label: 'Confirm' },
      ]

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Advanced Backup Recovery Wizard">
      <div className="space-y-5 max-h-[80vh] overflow-y-auto pr-1">
        {/* Selected Backup Summary Banner */}
        {selectedBackup && (
          <div className="bg-slate-900/90 border border-slate-700/80 p-3.5 rounded-xl flex items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center space-x-3 truncate">
              <div className="p-2.5 bg-blue-600/20 rounded-xl border border-blue-500/30 text-blue-400 shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div className="truncate">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-white text-sm truncate">{selectedBackup.name}</span>
                  <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-mono text-[10px] uppercase font-semibold border border-blue-500/30 shrink-0">
                    {selectedBackup.backup_type}
                  </span>
                </div>
                <div className="text-slate-400 font-mono text-xs truncate mt-0.5">
                  Source: <span className="text-slate-200">{selectedBackup.source_path}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs text-blue-400 hover:text-blue-300 underline font-medium px-2 py-1 shrink-0"
            >
              Change Backup
            </button>
          </div>
        )}

        {/* Wizard Steps Header */}
        <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
          {stepsList.map((s, idx) => {
            const isActive = step === s.num
            const isDone = step > s.num
            return (
              <div key={s.num} className="flex items-center space-x-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    isDone
                      ? 'bg-emerald-500 text-slate-950 shadow-md'
                      : isActive
                      ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-400/40'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </div>
                <span
                  className={`text-xs font-medium hidden sm:inline ${
                    isActive ? 'text-white font-semibold' : 'text-slate-400'
                  }`}
                >
                  {s.label}
                </span>
                {idx < stepsList.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-slate-600 hidden sm:block ml-1" />
                )}
              </div>
            )
          })}
        </div>

        {/* STEP 1: Select Backup (Only shown if user wants to change backup) */}
        {step === 1 && (
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-200">Step 1: Choose Backup Image to Restore</h4>

            {backups.length === 0 ? (
              <p className="text-sm text-slate-400 py-4 text-center">No completed backups available to restore.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {backups.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => handleSelectBackup(b)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      selectedBackup?.id === b.id
                        ? 'bg-blue-600/20 border-blue-500 text-white shadow-md'
                        : 'bg-slate-900/50 border-slate-700/60 hover:bg-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">{b.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-700 uppercase font-mono">{b.backup_type}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
                      <span>Source: {b.source_path}</span>
                      <span>Size: {b.size}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                disabled={!selectedBackup}
                onClick={() => setStep(2)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm rounded-lg transition-colors font-medium"
              >
                <span>Next: Select Files</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Select Files / Preview */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-200">Select Files to Restore</h4>
              <div className="flex space-x-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setRestoreType('full')
                    if (backupContents?.files) {
                      setSelectedFiles(backupContents.files.map((f) => f.path))
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    restoreType === 'full' ? 'bg-blue-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Restore All Files
                </button>
                <button
                  type="button"
                  onClick={() => setRestoreType('partial')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    restoreType === 'partial' ? 'bg-blue-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Select Specific Files
                </button>
              </div>
            </div>

            {loadingContents ? (
              <div className="py-8 text-center text-slate-400">Inspecting backup structure...</div>
            ) : backupContents?.files ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                  <span>Total items in image: {backupContents.total_files}</span>
                  {restoreType === 'partial' && (
                    <span className="text-blue-400 font-semibold">{selectedFiles.length} item(s) selected</span>
                  )}
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 max-h-60 overflow-y-auto space-y-2">
                  {backupContents.files.map((file) => {
                    const isSelected = selectedFiles.includes(file.path)
                    const isHighlighted = restoreType === 'full' || isSelected

                    return (
                      <div
                        key={file.path}
                        onClick={() => restoreType === 'partial' && toggleFileSelection(file.path)}
                        className={`flex items-center justify-between p-2.5 rounded-lg border transition-all ${
                          isHighlighted
                            ? 'bg-blue-600 border-blue-500 text-white font-semibold shadow-md cursor-pointer'
                            : 'bg-slate-900/40 border-slate-800 text-slate-500 hover:bg-slate-800/60 hover:text-slate-300 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 truncate">
                          {restoreType === 'partial' && (
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center text-[10px] shrink-0 ${
                                isSelected ? 'bg-white text-blue-600 font-bold' : 'border border-slate-600'
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 text-blue-600 stroke-[3]" />}
                            </div>
                          )}
                          <File className={`w-4 h-4 shrink-0 ${isHighlighted ? 'text-emerald-300' : 'text-slate-600'}`} />
                          <span className="font-mono text-xs truncate">{file.path}</span>
                        </div>
                        <span className={`text-xs font-mono shrink-0 ml-2 ${isHighlighted ? 'text-blue-100' : 'text-slate-600'}`}>
                          {file.size}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">Unable to load files preview.</p>
            )}

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm rounded-lg transition-colors"
              >
                Change Backup
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors shadow"
              >
                <span>Next: Target Location</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Choose Restore Location */}
        {step === 3 && (
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-200">Choose Restore Destination</h4>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Restore Destination Path
                </label>
                <input
                  type="text"
                  placeholder="e.g. /home/deeksha/enterprise-monitor/company_data"
                  value={restorePath}
                  onChange={(e) => setRestorePath(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:border-blue-500"
                />
                <p className="text-xs text-slate-400 mt-1.5">
                  Defaulted to original backup path (<span className="text-blue-400 font-mono font-medium">{selectedBackup?.source_path}</span>). You can edit this path to restore anywhere else.
                </p>
              </div>

              <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-700/50 flex items-start space-x-3">
                <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-semibold text-white">Safe Restore & Integrity Protection</p>
                  <p className="text-slate-400">
                    Files will be restored directly to the destination. Directories will be created automatically if missing.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setStep(2)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm rounded-lg transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setStep(4)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors shadow"
              >
                <span>Next: Confirm</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Confirm & Execute */}
        {step === 4 && (
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-200">Confirm & Initiate Recovery</h4>

            <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-3 text-sm">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Selected Backup:</span>
                <span className="font-semibold text-white">{selectedBackup?.name}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Backup Type:</span>
                <span className="font-semibold uppercase text-blue-400">{selectedBackup?.backup_type}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Restore Scope:</span>
                <span className="font-semibold text-white">
                  {restoreType === 'full' ? 'Full Backup Image' : `${selectedFiles.length} Specific File(s)`}
                </span>
              </div>

              <div className="flex justify-between py-1">
                <span className="text-slate-400">Destination Path:</span>
                <span className="font-mono text-emerald-400 text-xs truncate max-w-[240px]">
                  {restorePath.trim() || selectedBackup?.source_path}
                </span>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setStep(3)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm rounded-lg transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleExecuteRestore}
                disabled={restoring}
                className="flex items-center space-x-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors shadow-lg"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{restoring ? 'Restoring Data...' : 'Confirm & Restore Now'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

export default RestoreWizard
