import React, { useState, useEffect } from 'react'
import { api } from '../services/api'
import DeduplicationCard from '../components/DeduplicationCard'
import RaidSimulator from '../components/RaidSimulator'
import { useToast } from '../context/ToastContext'
import { HardDrive, Database, FolderOpen, Copy, ShieldCheck } from 'lucide-react'

const Storage = () => {
  const { showSuccess, showError } = useToast()
  const [storage, setStorage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dedupReport, setDedupReport] = useState(null)
  const [scanningDedup, setScanningDedup] = useState(false)
  const [activeTab, setActiveTab] = useState('overview') // 'overview' or 'raid'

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

  const handleRunDeduplication = async () => {
    setScanningDedup(true)
    try {
      const res = await api.getDeduplicationReport('/home/deeksha/enterprise-monitor/company_data')
      setDedupReport(res.data)
      showSuccess(`Deduplication scan complete: ${res.data.duplicates_found || 0} duplicate file(s) found!`)
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to run deduplication analysis')
    } finally {

      setScanningDedup(false)
    }
  }


  if (loading) {
    return <div className="py-12 text-center text-slate-400">Loading storage metrics...</div>
  }

  return (
    <div className="space-y-6">
      {/* Top Header & Tab Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Storage & Data Protection</h1>
          <p className="text-slate-400">Disk capacity, deduplication metrics, and RAID fault tolerance</p>
        </div>

        <div className="flex space-x-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeTab === 'overview'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <HardDrive className="w-4 h-4" />
            <span>Capacity & Dedup</span>
          </button>

          <button
            onClick={() => setActiveTab('raid')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeTab === 'raid'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>RAID Simulator</span>
          </button>
        </div>
      </div>

      {activeTab === 'overview' ? (
        <div className="space-y-6">
          {/* Deduplication Action Bar */}
          <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <Copy className="w-6 h-6 text-indigo-400" />
              <div>
                <h3 className="font-bold text-white text-base">File Deduplication Simulator</h3>
                <p className="text-xs text-slate-400">
                  Analyze block/file hash redundancies across all backed up data sets
                </p>
              </div>
            </div>

            <button
              onClick={handleRunDeduplication}
              disabled={scanningDedup}
              className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
            >
              <Copy className="w-4 h-4" />
              <span>{scanningDedup ? 'Scanning Hashes...' : 'Run Deduplication Scan'}</span>
            </button>
          </div>

          {/* Deduplication Report Card */}
          {dedupReport && <DeduplicationCard report={dedupReport} />}

          {/* Storage Grids */}
          {storage && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                <div className="flex items-center space-x-3 mb-6">
                  <HardDrive className="w-6 h-6 text-blue-500" />
                  <h2 className="text-xl font-semibold text-white">Disk Volumes</h2>
                </div>
                <div className="space-y-4">
                  {storage.disks?.map((disk, index) => (
                    <div key={index}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-white font-medium">{disk.name}</span>
                        <span className="text-slate-400">
                          {disk.used} / {disk.total}
                        </span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full transition-all ${
                            disk.percentage > 90
                              ? 'bg-red-500'
                              : disk.percentage > 70
                              ? 'bg-yellow-500'
                              : 'bg-green-500'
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
                  <h2 className="text-xl font-semibold text-white">Database Files</h2>
                </div>
                <div className="space-y-4">
                  {storage.databases?.map((db, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <Database className="w-4 h-4 text-slate-400" />
                        <span className="text-white font-medium">{db.name}</span>
                      </div>
                      <span className="text-slate-400 font-mono text-sm">{db.size}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 lg:col-span-2">
                <div className="flex items-center space-x-3 mb-6">
                  <FolderOpen className="w-6 h-6 text-green-500" />
                  <h2 className="text-xl font-semibold text-white">Directory Sizes</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {storage.directories?.map((dir, index) => (
                    <div key={index} className="p-4 bg-slate-700/50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <FolderOpen className="w-4 h-4 text-slate-400" />
                        <span className="text-white font-medium">{dir.name}</span>
                      </div>
                      <p className="text-slate-400 font-mono text-sm">{dir.size}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <RaidSimulator />
      )}
    </div>
  )
}

export default Storage
