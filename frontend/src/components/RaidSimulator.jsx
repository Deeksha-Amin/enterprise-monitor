import React, { useState } from 'react'
import { HardDrive, AlertOctagon, CheckCircle2, XCircle, Info, ShieldCheck, RefreshCw } from 'lucide-react'

const RAID_CONFIGS = {
  'RAID 0': {
    description: 'Striping without parity. Maximum performance, zero fault tolerance.',
    minDisks: 2,
    calcCapacity: (n, size) => n * size,
    calcFaultTolerance: () => 0,
    checkFailure: (failedCount) => (failedCount > 0 ? 'FAIL' : 'OK'),
    failureMessage: (failedCount) =>
      failedCount > 0
        ? '❌ Data Lost! RAID 0 has no redundancy. Any single disk failure destroys all data.'
        : '✅ Data Safe. All disks functional.',
  },
  'RAID 1': {
    description: 'Mirroring. Identical copy of data across drives.',
    minDisks: 2,
    calcCapacity: (n, size) => size,
    calcFaultTolerance: (n) => n - 1,
    checkFailure: (failedCount, n) => (failedCount >= n ? 'FAIL' : 'OK'),
    failureMessage: (failedCount, n) =>
      failedCount >= n
        ? '❌ Data Lost! All mirror drives failed.'
        : failedCount > 0
        ? '✅ Data Safe! Operating on remaining mirror drive(s).'
        : '✅ Data Safe. All disks operational.',
  },
  'RAID 5': {
    description: 'Block-level striping with distributed parity. 1-disk fault tolerance.',
    minDisks: 3,
    calcCapacity: (n, size) => Math.max(0, n - 1) * size,
    calcFaultTolerance: () => 1,
    checkFailure: (failedCount) => (failedCount > 1 ? 'FAIL' : 'OK'),
    failureMessage: (failedCount) =>
      failedCount > 1
        ? '❌ Data Lost! RAID 5 can only tolerate 1 disk failure. 2+ failures corrupt array.'
        : failedCount === 1
        ? '✅ Recoverable! Array running in degraded mode. Replace failed disk to rebuild parity.'
        : '✅ Data Safe. All disks operational.',
  },
  'RAID 6': {
    description: 'Block-level striping with dual distributed parity. 2-disk fault tolerance.',
    minDisks: 4,
    calcCapacity: (n, size) => Math.max(0, n - 2) * size,
    calcFaultTolerance: () => 2,
    checkFailure: (failedCount) => (failedCount > 2 ? 'FAIL' : 'OK'),
    failureMessage: (failedCount) =>
      failedCount > 2
        ? '❌ Data Lost! RAID 6 can only tolerate up to 2 simultaneous disk failures.'
        : failedCount > 0
        ? `✅ Recoverable! ${failedCount} disk(s) failed. Parity guarantees data protection.`
        : '✅ Data Safe. All disks operational.',
  },
  'RAID 10': {
    description: 'Stripe of Mirrors (RAID 1+0). High speed + multi-drive fault tolerance.',
    minDisks: 4,
    calcCapacity: (n, size) => (n / 2) * size,
    calcFaultTolerance: (n) => n / 2,
    checkFailure: (failedCount, n) => (failedCount > n / 2 ? 'FAIL' : 'OK'),
    failureMessage: (failedCount, n) =>
      failedCount > n / 2
        ? '❌ Data Lost! Multiple drive failures in same mirrored set exceeded fault tolerance.'
        : failedCount > 0
        ? '✅ Recoverable! Mirrored drive protection keeps array fully online.'
        : '✅ Data Safe. All disks operational.',
  },
}

const RaidSimulator = () => {
  const [selectedRaid, setSelectedRaid] = useState('RAID 5')
  const [numDisks, setNumDisks] = useState(4)
  const [diskSize, setDiskSize] = useState(2) // in TB
  const [failedDisks, setFailedDisks] = useState([])

  const config = RAID_CONFIGS[selectedRaid]
  const actualDisks = Math.max(config.minDisks, numDisks)

  const toggleDiskState = (index) => {
    setFailedDisks((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    )
  }

  const resetDisks = () => setFailedDisks([])

  const usableCapacity = config.calcCapacity(actualDisks, diskSize)
  const totalCapacity = actualDisks * diskSize
  const faultTolerance = config.calcFaultTolerance(actualDisks)
  const failureStatus = config.checkFailure(failedDisks.length, actualDisks)
  const statusMessage = config.failureMessage(failedDisks.length, actualDisks)

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-700 pb-4">
        <div>
          <div className="flex items-center space-x-3">
            <ShieldCheck className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-bold text-white">RAID Storage Protection Simulator</h2>
          </div>
          <p className="text-slate-400 text-sm mt-1">
            Simulate hardware array fault tolerance, parity overhead, and drive failure scenarios.
          </p>
        </div>

        {/* RAID Selector */}
        <div className="flex flex-wrap gap-2">
          {Object.keys(RAID_CONFIGS).map((raidKey) => (
            <button
              key={raidKey}
              onClick={() => {
                setSelectedRaid(raidKey)
                setFailedDisks([])
                if (numDisks < RAID_CONFIGS[raidKey].minDisks) {
                  setNumDisks(RAID_CONFIGS[raidKey].minDisks)
                }
              }}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                selectedRaid === raidKey
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {raidKey}
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-slate-300 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
        <span className="font-semibold text-blue-400">{selectedRaid}: </span>
        {config.description}
      </p>

      {/* Controls & Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/60 space-y-2">
          <label className="block text-xs font-medium text-slate-400">Total Drives</label>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              min={config.minDisks}
              max="16"
              value={actualDisks}
              onChange={(e) => {
                setNumDisks(parseInt(e.target.value) || config.minDisks)
                setFailedDisks([])
              }}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-bold text-lg focus:outline-none focus:border-blue-500"
            />
            <span className="text-xs text-slate-500">disks</span>
          </div>
        </div>

        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/60 space-y-2">
          <label className="block text-xs font-medium text-slate-400">Disk Size (TB)</label>
          <input
            type="number"
            min="1"
            max="100"
            value={diskSize}
            onChange={(e) => setDiskSize(parseInt(e.target.value) || 1)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-bold text-lg focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/60 space-y-1">
          <span className="text-xs font-medium text-slate-400">Usable Capacity</span>
          <p className="text-2xl font-bold text-emerald-400">{usableCapacity} TB</p>
          <p className="text-xs text-slate-500">Total Raw: {totalCapacity} TB</p>
        </div>

        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/60 space-y-1">
          <span className="text-xs font-medium text-slate-400">Fault Tolerance</span>
          <p className="text-2xl font-bold text-blue-400">{faultTolerance} Drive(s)</p>
          <p className="text-xs text-slate-500">Can survive failure</p>
        </div>
      </div>

      {/* Interactive Disk Array Visualization */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-300">
            Interactive Array Visualizer <span className="text-xs text-slate-400 font-normal">(Click drive to toggle failure)</span>
          </h3>
          <button
            onClick={resetDisks}
            className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white bg-slate-700/50 hover:bg-slate-700 px-3 py-1 rounded-lg transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Drives</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {Array.from({ length: actualDisks }).map((_, i) => {
            const isFailed = failedDisks.includes(i)
            return (
              <div
                key={i}
                onClick={() => toggleDiskState(i)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col items-center justify-center space-y-2 text-center ${
                  isFailed
                    ? 'bg-rose-500/15 border-rose-500 text-rose-300 animate-pulse'
                    : 'bg-slate-900/80 border-slate-700 text-slate-200 hover:border-slate-500'
                }`}
              >
                <HardDrive className={`w-7 h-7 ${isFailed ? 'text-rose-400' : 'text-emerald-400'}`} />
                <span className="text-xs font-bold font-mono">Drive {i + 1}</span>
                <span className="text-[10px] text-slate-400">{diskSize} TB</span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    isFailed ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                  }`}
                >
                  {isFailed ? 'FAILED' : 'ONLINE'}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Failure Scenario Result Box */}
      <div
        className={`p-4 rounded-xl border flex items-center space-x-4 ${
          failureStatus === 'FAIL'
            ? 'bg-rose-500/10 border-rose-500/40 text-rose-300'
            : failedDisks.length > 0
            ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
            : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
        }`}
      >
        {failureStatus === 'FAIL' ? (
          <XCircle className="w-8 h-8 flex-shrink-0 text-rose-400" />
        ) : (
          <CheckCircle2 className="w-8 h-8 flex-shrink-0 text-emerald-400" />
        )}
        <div>
          <h4 className="font-bold text-sm">
            Failure Scenario Assessment ({failedDisks.length} drive(s) down)
          </h4>
          <p className="text-sm font-medium mt-0.5">{statusMessage}</p>
        </div>
      </div>
    </div>
  )
}

export default RaidSimulator
