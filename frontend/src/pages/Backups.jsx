import React, { useState, useEffect } from 'react'
import BackupCard from '../components/BackupCard'
import { api } from '../services/api'
import { Database, Plus, RefreshCw } from 'lucide-react'

const Backups = () => {
  const [backups, setBackups] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    fetchBackups()
  }, [])

  const fetchBackups = async () => {
    try {
      const response = await api.getBackups()
      setBackups(response.data)
    } catch (error) {
      console.error('Error fetching backups:', error)
    } finally {
      setLoading(false)
    }
  }

  const createBackup = async () => {
    setCreating(true)
    try {
      await api.createBackup()
      await fetchBackups()
    } catch (error) {
      console.error('Error creating backup:', error)
    } finally {
      setCreating(false)
    }
  }

  if (loading) {
    return <div className="text-center text-slate-400">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Backups</h1>
          <p className="text-slate-400">Manage your system backups</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={fetchBackups}
            className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
          <button
            onClick={createBackup}
            disabled={creating}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{creating ? 'Creating...' : 'New Backup'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {backups.map((backup) => (
          <BackupCard key={backup.id} backup={backup} />
        ))}
      </div>

      {backups.length === 0 && (
        <div className="text-center py-12">
          <Database className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No backups available</p>
        </div>
      )}
    </div>
  )
}

export default Backups
