import React, { useState, useEffect } from 'react'
import Modal from './Modal'
import { api } from '../services/api'
import { useToast } from '../context/ToastContext'
import { Calendar, Plus, Trash2, Power, Clock } from 'lucide-react'

const ScheduleModal = ({ isOpen, onClose }) => {
  const { showSuccess, showError } = useToast()
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    source_path: '',
    backup_type: 'full',
    schedule_type: 'daily',
    schedule: '0 0 * * *',
  })

  useEffect(() => {
    if (isOpen) {
      fetchSchedules()
    }
  }, [isOpen])

  const fetchSchedules = async () => {
    setLoading(true)
    try {
      const res = await api.getSchedules()
      setSchedules(res.data)
    } catch (err) {
      showError('Failed to load backup schedules')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await api.createSchedule(formData)
      showSuccess('Schedule created successfully')
      setIsEditing(false)
      fetchSchedules()
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to create schedule')
    }
  }

  const handleToggle = async (id, currentEnabled) => {
    try {
      await api.toggleSchedule(id, !currentEnabled)
      showSuccess(`Schedule ${!currentEnabled ? 'enabled' : 'disabled'}`)
      fetchSchedules()
    } catch (err) {
      showError('Failed to toggle schedule')
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.deleteSchedule(id)
      showSuccess('Schedule deleted')
      fetchSchedules()
    } catch (err) {
      showError('Failed to delete schedule')
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Backup Schedule Management">
      <div className="space-y-6 max-h-[75vh] overflow-y-auto pr-1">
        {!isEditing ? (
          <>
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Configured automated backup schedules</p>
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg text-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>New Schedule</span>
              </button>
            </div>

            {loading ? (
              <div className="py-8 text-center text-slate-400">Loading schedules...</div>
            ) : schedules.length === 0 ? (
              <div className="py-8 text-center bg-slate-900/50 rounded-xl border border-slate-700/50">
                <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">No backup schedules configured yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {schedules.map((sched) => (
                  <div
                    key={sched.id}
                    className="p-4 bg-slate-900/60 rounded-xl border border-slate-700/60 flex items-center justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-white">{sched.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded uppercase bg-blue-500/20 text-blue-300">
                          {sched.backup_type}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded capitalize bg-purple-500/20 text-purple-300">
                          {sched.schedule_type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 font-mono">{sched.source_path || 'Default Source'}</p>
                      <div className="flex items-center space-x-2 text-xs text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span>Next run: {sched.next_run || 'Pending'}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleToggle(sched.id, sched.enabled)}
                        className={`p-2 rounded-lg transition-colors ${
                          sched.enabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-400'
                        }`}
                        title={sched.enabled ? 'Disable Schedule' : 'Enable Schedule'}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(sched.id)}
                        className="p-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors"
                        title="Delete Schedule"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4">
            <h4 className="text-md font-semibold text-white border-b border-slate-700 pb-2">Create New Schedule</h4>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Schedule Name</label>
              <input
                type="text"
                required
                placeholder="Nightly Full Backup"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Source Path (Optional)</label>
              <input
                type="text"
                placeholder="Leave blank for project default"
                value={formData.source_path}
                onChange={(e) => setFormData({ ...formData, source_path: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Backup Type</label>
                <select
                  value={formData.backup_type}
                  onChange={(e) => setFormData({ ...formData, backup_type: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="full">Full</option>
                  <option value="incremental">Incremental</option>
                  <option value="differential">Differential</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Frequency</label>
                <select
                  value={formData.schedule_type}
                  onChange={(e) => setFormData({ ...formData, schedule_type: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="daily">Daily (Midnight)</option>
                  <option value="weekly">Weekly (Sunday)</option>
                  <option value="monthly">Monthly (1st of month)</option>
                  <option value="custom">Custom Cron</option>
                </select>
              </div>
            </div>

            {formData.schedule_type === 'custom' && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Cron Expression</label>
                <input
                  type="text"
                  placeholder="0 2 * * *"
                  value={formData.schedule}
                  onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white font-mono focus:outline-none focus:border-blue-500"
                />
              </div>
            )}

            <div className="pt-4 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
              >
                Save Schedule
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  )
}

export default ScheduleModal
