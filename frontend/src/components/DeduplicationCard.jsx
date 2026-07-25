import React from 'react'
import { Copy, FileSearch, Save, Percent } from 'lucide-react'

const DeduplicationCard = ({ report }) => {
  if (!report) return null

  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-700 pb-3">
        <div className="flex items-center space-x-3">
          <Copy className="w-5 h-5 text-indigo-400" />
          <h3 className="font-semibold text-white">Deduplication Simulation Report</h3>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 font-medium">
          SHA-256 Analysis
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-700/50">
          <div className="flex items-center space-x-2 text-slate-400 text-xs mb-1">
            <FileSearch className="w-4 h-4 text-blue-400" />
            <span>Files Scanned</span>
          </div>
          <p className="text-2xl font-bold text-white">{report.files_scanned}</p>
        </div>

        <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-700/50">
          <div className="flex items-center space-x-2 text-slate-400 text-xs mb-1">
            <Copy className="w-4 h-4 text-amber-400" />
            <span>Duplicates Found</span>
          </div>
          <p className="text-2xl font-bold text-amber-400">{report.duplicate_files}</p>
        </div>

        <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-700/50">
          <div className="flex items-center space-x-2 text-slate-400 text-xs mb-1">
            <Save className="w-4 h-4 text-emerald-400" />
            <span>Potential Space Saved</span>
          </div>
          <p className="text-2xl font-bold text-emerald-400">{report.potential_savings_formatted}</p>
        </div>

        <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-700/50">
          <div className="flex items-center space-x-2 text-slate-400 text-xs mb-1">
            <Percent className="w-4 h-4 text-purple-400" />
            <span>Dedup Savings %</span>
          </div>
          <p className="text-2xl font-bold text-purple-400">{report.savings_percent}%</p>
        </div>
      </div>
    </div>
  )
}

export default DeduplicationCard
