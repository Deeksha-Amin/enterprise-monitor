import React, { useState, useEffect } from 'react'
import Modal from './Modal'
import { api } from '../services/api'
import { useToast } from '../context/ToastContext'
import { ShieldAlert, Trash2, Save, RefreshCw } from 'lucide-react'

const RetentionModal = ({ isOpen, onClose }) => {
  const { showSuccess, showError } = useToast()
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [cleaning, setCleaning] = useState(false)
  const [settings, setSettings] = useState({
    enabled: true,
    days_to_retain: 30,
    max_backups: 10,
  })

  useEffect(() => {
    if (isOpen) {
      fetchSettings()
    }
  }, [isOpen])

  const fetchSettings = async () => {
    setLoading(true)
    try {
      const res = await api.getRetentionSettings()
      setSettings(res.data)
    } catch (err) {
      showError('Failed to load retention settings')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.updateRetentionSettings(settings)
      showSuccess('Retention policy updated successfully')
      onClose()
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to update retention policy')
    } finally {
      setSaving(false)
    }
  }

  const handleRunCleanup = async () => {
    setCleaning(true)
    try {
      const res = await api.runRetentionCleanup()
      showSuccess(`Cleanup complete: deleted ${res.data.deleted_count} expired backups`)
    } catch (err) {
      showError('Failed to run retention cleanup')
    } finally {
      setCleaning(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Backup Retention Policy">
      {loading ? (
        <div className="py-8 text-center text-slate-400">Loading policy settings...</div>
      ) : (
        <form onSubmit={handleSave} className="space-y-5">
          <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-700/60">
            <div>
              <p className="font-semibold text-white">Enable Auto Retention</p>
              <p className="text-xs text-slate-400">Automatically prune expired or excess backups in background</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={!!settings.enabled}
                onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Retention Period (Days to Retain)
              </label>
              <input
                type="number"
                min="1"
                max="365"
                value={settings.days_to_retain}
                onChange={(e) => setSettings({ ...settings, days_to_retain: parseInt(e.target.value) || 1 })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              />
              <p className="text-xs text-slate-400 mt-1">Backups older than this number of days will be deleted.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Maximum Backups to Keep
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={settings.max_backups}
                onChange={(e) => setSettings({ ...settings, max_backups: parseInt(e.target.value) || 1 })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              />
              <p className="text-xs text-slate-400 mt-1">Keep only the most recent N backups regardless of age.</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-700/60 flex items-center justify-between">
            <button
              type="button"
              onClick={handleRunCleanup}
              disabled={cleaning}
              className="flex items-center space-x-2 text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 px-3.5 py-2 rounded-lg text-sm transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>{cleaning ? 'Cleaning...' : 'Run Auto Cleanup Now'}</span>
            </button>

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  )
}

export default RetentionModal
