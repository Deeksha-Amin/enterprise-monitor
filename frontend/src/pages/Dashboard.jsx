import React, { useState, useEffect } from 'react'
import { api } from '../services/api'
import {
  Database,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  AlertOctagon,
  HardDrive,
  Save,
  TrendingUp,
  BarChart2,
  LineChart,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'

const Dashboard = () => {
  const [health, setHealth] = useState(null)
  const [charts, setCharts] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData(true)
    const interval = setInterval(() => {
      fetchData(false)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const fetchData = async (isInitial = false) => {
    if (isInitial) setLoading(true)
    try {
      const [healthRes, chartsRes] = await Promise.all([
        api.getHealthStats(),
        api.getDashboardCharts(),
      ])
      setHealth(healthRes.data)
      setCharts(chartsRes.data)
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
    } finally {
      if (isInitial) setLoading(false)
    }
  }

  if (loading) {
    return <div className="py-12 text-center text-slate-400">Loading platform health metrics...</div>
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-3xl font-bold text-white mb-1">Backup Health Dashboard</h1>
            <span className="inline-flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Live (3s Auto Refresh)</span>
            </span>
          </div>
          <p className="text-slate-400 text-xs">System protection, efficiency analytics, and recovery metrics</p>
        </div>
      </div>

      {/* Total Storage Saved Hero Banner */}
      {health && (
        <div className="bg-gradient-to-r from-blue-950 via-slate-800 to-purple-950 rounded-xl p-6 border border-slate-700/80 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="p-3.5 bg-blue-600/20 rounded-2xl border border-blue-500/30">
              <TrendingUp className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
                Total Storage Saved Across All Jobs
              </span>
              <p className="text-4xl font-extrabold text-white mt-1">
                {health.total_storage_saved_formatted || '0 B'}
              </p>
            </div>
          </div>

          <div className="flex space-x-6 text-right border-t sm:border-t-0 sm:border-l border-slate-700/80 pt-4 sm:pt-0 sm:pl-6">
            <div>
              <span className="text-xs text-slate-400 block">Compression Savings</span>
              <span className="text-lg font-bold text-emerald-400">
                {health.compression_savings_formatted}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Deduplication Savings</span>
              <span className="text-lg font-bold text-purple-400">
                {health.deduplication_savings_formatted}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 8 Health Stats Widgets Grid */}
      {health && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Total Backups</span>
              <Database className="w-4 h-4 text-blue-400" />
            </div>
            <p className="text-2xl font-bold text-white">{health.total_backups}</p>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Successful Backups</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-emerald-400">{health.successful_backups}</p>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Failed Backups</span>
              <XCircle className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-2xl font-bold text-rose-400">{health.failed_backups}</p>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Scheduled Jobs</span>
              <Clock className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-2xl font-bold text-purple-400">{health.scheduled_backups}</p>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Total Restores</span>
              <RotateCcw className="w-4 h-4 text-cyan-400" />
            </div>
            <p className="text-2xl font-bold text-white">{health.total_restores}</p>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Failed Restores</span>
              <AlertOctagon className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-2xl font-bold text-rose-400">{health.failed_restores}</p>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Compression Savings</span>
              <Save className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-lg font-bold text-emerald-400">
              {health.compression_savings_formatted}
            </p>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Deduplication Savings</span>
              <HardDrive className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-lg font-bold text-purple-400">
              {health.deduplication_savings_formatted}
            </p>
          </div>
        </div>
      )}

      {/* Analytics Charts Grid */}
      {charts && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Backups Per Day Chart */}
          <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Backups Per Day (7 Days)</h3>
              <BarChart2 className="w-5 h-5 text-blue-400" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.backups_per_day}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }}
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Restore Activity Chart */}
          <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Restore Activity</h3>
              <RotateCcw className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.restore_activity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }}
                  />
                  <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Storage Savings Trend Chart */}
          <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Storage Savings Trend (MB Saved)</h3>
              <LineChart className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.storage_savings_trend}>
                  <defs>
                    <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="saved_mb"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#savingsGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
