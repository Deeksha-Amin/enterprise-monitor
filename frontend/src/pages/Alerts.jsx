import React, { useState, useEffect } from 'react'
import AlertCard from '../components/AlertCard'
import { api } from '../services/api'
import { useToast } from '../context/ToastContext'
import { AlertTriangle, Filter, ShieldCheck, RefreshCw } from 'lucide-react'

const Alerts = () => {
  const { showSuccess, showError } = useToast()
  const [alerts, setAlerts] = useState([])
  const [filteredAlerts, setFilteredAlerts] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAlerts()
  }, [])

  useEffect(() => {
    if (filter === 'all') {
      setFilteredAlerts(alerts)
    } else {
      setFilteredAlerts(alerts.filter((alert) => alert.severity === filter))
    }
  }, [filter, alerts])

  const fetchAlerts = async () => {
    setLoading(true)
    try {
      const response = await api.getAlerts()
      setAlerts(response.data || [])
      setFilteredAlerts(response.data || [])
    } catch (error) {
      console.error('Error fetching alerts:', error)
      showError('Failed to fetch system alerts')
    } finally {
      setLoading(false)
    }
  }

  const handleResolveAlert = async (alertId) => {
    try {
      await api.resolveAlert(alertId)
      showSuccess(`Alert #${alertId} marked as resolved!`)
      setAlerts((prev) => prev.filter((a) => a.id !== alertId))
    } catch (err) {
      showError('Failed to resolve alert')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">System Alerts & Notifications</h1>
          <p className="text-slate-400 text-xs">Real-time health monitoring, warnings, and system alerts</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchAlerts}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 transition-all"
            title="Refresh alerts"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {/* Filter Dropdown */}
          <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alerts Count Bar */}
      <div className="flex items-center justify-between bg-slate-900/60 border border-slate-800 p-3.5 rounded-xl text-xs">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <span className="text-slate-300 font-semibold">Active Unresolved Alerts:</span>
          <span className="bg-blue-600 text-white font-bold px-2 py-0.5 rounded-md text-[11px]">
            {filteredAlerts.length}
          </span>
        </div>
        <span className="text-slate-500 text-[11px]">Click "Resolve" on any alert to dismiss it</span>
      </div>

      {/* Alerts List */}
      {loading ? (
        <div className="text-center text-slate-400 py-12 text-xs font-semibold">Loading system alerts...</div>
      ) : (
        <div className="space-y-3">
          {filteredAlerts.map((alert) => (
            <AlertCard key={alert.id} alert={alert} onResolve={handleResolveAlert} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredAlerts.length === 0 && (
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl text-center py-16 px-4 space-y-4">
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full w-fit mx-auto">
            <ShieldCheck className="w-10 h-10" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">All Systems Operational</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              There are no active unresolved alerts. Your enterprise backup platform is running smoothly.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default Alerts
