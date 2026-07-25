import React from 'react'
import { Calculator, FileText, Folder, HardDrive, Cpu } from 'lucide-react'

const EstimateCard = ({ estimate }) => {
  if (!estimate) return null

  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700 space-y-4">
      <div className="flex items-center space-x-3 border-b border-slate-700 pb-3">
        <Calculator className="w-5 h-5 text-purple-400" />
        <h3 className="font-semibold text-white">Pre-Backup Size Estimation</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50">
          <div className="flex items-center space-x-2 text-slate-400 text-xs mb-1">
            <FileText className="w-3.5 h-3.5" />
            <span>File Count</span>
          </div>
          <p className="text-lg font-bold text-white">{estimate.file_count}</p>
        </div>

        <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50">
          <div className="flex items-center space-x-2 text-slate-400 text-xs mb-1">
            <Folder className="w-3.5 h-3.5" />
            <span>Folder Count</span>
          </div>
          <p className="text-lg font-bold text-white">{estimate.folder_count}</p>
        </div>

        <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50">
          <div className="flex items-center space-x-2 text-slate-400 text-xs mb-1">
            <HardDrive className="w-3.5 h-3.5" />
            <span>Estimated Size</span>
          </div>
          <p className="text-lg font-bold text-blue-400">{estimate.estimated_size_formatted}</p>
        </div>

        <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50">
          <div className="flex items-center space-x-2 text-slate-400 text-xs mb-1">
            <Cpu className="w-3.5 h-3.5" />
            <span>Compressed Size</span>
          </div>
          <p className="text-lg font-bold text-emerald-400">{estimate.estimated_compressed_size_formatted}</p>
          <p className="text-xs text-slate-400 mt-0.5">Ratio: {estimate.estimated_compression_ratio}x</p>
        </div>
      </div>
    </div>
  )
}

export default EstimateCard
