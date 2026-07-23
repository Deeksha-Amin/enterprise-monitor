import React, { useState, useEffect } from 'react'
import MetricCard from '../components/MetricCard'
import ServerCard from '../components/ServerCard'
import AlertCard from '../components/AlertCard'
import { api } from '../services/api'

const Dashboard = () => {
  const [metrics, setMetrics] = useState(null)
  const [servers, setServers] = useState([])
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [metricsRes, serversRes, alertsRes] = await Promise.all([
        api.getMetrics(),
        api.getServers(),
        api.getAlerts()
      ])
      setMetrics(metricsRes.data)
      setServers(serversRes.data)
      setAlerts(alertsRes.data.slice(0, 5))
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center text-slate-400">Loading...</div>
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-slate-400">Monitor your enterprise infrastructure</p>
      </div>

      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard title="CPU Usage" value={metrics.cpu} unit="%" trend={metrics.cpu_trend} />
          <MetricCard title="Memory Usage" value={metrics.memory} unit="%" trend={metrics.memory_trend} />
          <MetricCard title="Disk Usage" value={metrics.disk} unit="%" trend={metrics.disk_trend} />
          <MetricCard title="Network" value={metrics.network} unit="Mbps" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Servers</h2>
          <div className="space-y-4">
            {servers.map((server) => (
              <ServerCard key={server.id} server={server} />
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Recent Alerts</h2>
          <div className="space-y-3">
            {alerts.map((alert) => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
