import React from 'react'
import { CheckCircle, XCircle } from 'lucide-react'

const ValidationSummary = ({ validation }) => {
  if (!validation) return null

  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-white">Validation Summary</h3>
        <span className={`text-sm font-medium ${validation.all_passed ? 'text-green-400' : 'text-red-400'}`}>
          {validation.summary}
        </span>
      </div>
      <div className="space-y-2">
        {validation.checks?.map((check) => (
          <div key={check.name} className="flex items-center gap-3 py-2 px-3 rounded-lg bg-slate-900/50">
            {check.passed ? (
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            )}
            <div>
              <p className="text-sm text-white">{check.label}</p>
              <p className="text-xs text-slate-400">{check.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ValidationSummary
