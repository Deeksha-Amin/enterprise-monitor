import React, { useState, useEffect } from 'react'
import { api } from '../services/api'
import { HardDrive, Database, FolderOpen } from 'lucide-react'

const Storage = () => {
  const [storage, setStorage] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStorage()
  }, [])

  const fetchStorage = async () => {
    try {
      const response = await api.getStorage()
      setStorage(response.data)
    } catch (error) {
      console.error('Error fetching storage:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center text-slate-400">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Storage</h1>
        <p className="text-slate-400">Monitor disk usage and storage capacity</p>
      </div>

      {storage && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <div className="flex items-center space-x-3 mb-6">
              <HardDrive className="w-6 h-6 text-blue-500" />
              <h2 className="text-xl font-semibold">Disk Usage</h2>
            </div>
            <div className="space-y-4">
              {storage.disks.map((disk, index) => (
                <div key={index}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-white font-medium">{disk.name}</span>
                    <span className="text-slate-400">{disk.used} / {disk.total}</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all ${
                        disk.percentage > 90 ? 'bg-red-500' :
                        disk.percentage > 70 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${disk.percentage}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{disk.percentage}% used</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <div className="flex items-center space-x-3 mb-6">
              <Database className="w-6 h-6 text-purple-500" />
              <h2 className="text-xl font-semibold">Database Storage</h2>
            </div>
            <div className="space-y-4">
              {storage.databases.map((db, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Database className="w-4 h-4 text-slate-400" />
                    <span className="text-white">{db.name}</span>
                  </div>
                  <span className="text-slate-400">{db.size}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 lg:col-span-2">
            <div className="flex items-center space-x-3 mb-6">
              <FolderOpen className="w-6 h-6 text-green-500" />
              <h2 className="text-xl font-semibold">Directory Sizes</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {storage.directories.map((dir, index) => (
                <div key={index} className="p-4 bg-slate-700/50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <FolderOpen className="w-4 h-4 text-slate-400" />
                    <span className="text-white font-medium">{dir.name}</span>
                  </div>
                  <p className="text-slate-400">{dir.size}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Storage
