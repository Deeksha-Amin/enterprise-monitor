import React, { useState } from 'react'
import { api } from '../services/api'
import { Wrench, Terminal, CheckCircle, XCircle, Loader2 } from 'lucide-react'

const Troubleshooting = () => {
  const [selectedCheck, setSelectedCheck] = useState('')
  const [results, setResults] = useState([])
  const [running, setRunning] = useState(false)

  const checks = [
    { id: 'disk_space', name: 'Disk Space Check', description: 'Check available disk space' },
    { id: 'memory', name: 'Memory Usage', description: 'Check system memory usage' },
    { id: 'cpu', name: 'CPU Performance', description: 'Check CPU performance' },
    { id: 'services', name: 'Service Status', description: 'Check running services' },
    { id: 'network', name: 'Network Connectivity', description: 'Test network connections' },
    { id: 'logs', name: 'System Logs', description: 'Check recent system logs' },
  ]

  const runCheck = async (checkId) => {
    setSelectedCheck(checkId)
    setRunning(true)
    setResults([])

    try {
      const response = await api.runTroubleshoot(checkId)
      setResults(response.data.results)
    } catch (error) {
      console.error('Error running check:', error)
      setResults([{ status: 'error', message: 'Failed to run diagnostic check' }])
    } finally {
      setRunning(false)
    }
  }

  const runAllChecks = async () => {
    setRunning(true)
    setResults([])
    const allResults = []

    for (const check of checks) {
      try {
        const response = await api.runTroubleshoot(check.id)
        allResults.push(...response.data.results)
      } catch (error) {
        allResults.push({ status: 'error', message: `Failed: ${check.name}` })
      }
    }

    setResults(allResults)
    setRunning(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Troubleshooting</h1>
          <p className="text-slate-400">Run diagnostic checks on your system</p>
        </div>
        <button
          onClick={runAllChecks}
          disabled={running}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Wrench className="w-4 h-4" />
          <span>{running ? 'Running...' : 'Run All Checks'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h2 className="text-xl font-semibold mb-4 flex items-center space-x-2">
            <Terminal className="w-5 h-5 text-blue-500" />
            <span>Diagnostic Checks</span>
          </h2>
          <div className="space-y-2">
            {checks.map((check) => (
              <button
                key={check.id}
                onClick={() => runCheck(check.id)}
                disabled={running}
                className={`w-full text-left p-4 rounded-lg border transition-colors ${
                  selectedCheck === check.id
                    ? 'bg-blue-600/20 border-blue-500'
                    : 'bg-slate-700/50 border-slate-600 hover:border-slate-500'
                } ${running ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="font-medium text-white">{check.name}</div>
                <div className="text-sm text-slate-400">{check.description}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h2 className="text-xl font-semibold mb-4">Results</h2>
          {running ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              Select a check to view results
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${
                    result.status === 'success'
                      ? 'bg-green-500/10 border-green-500'
                      : result.status === 'warning'
                      ? 'bg-yellow-500/10 border-yellow-500'
                      : 'bg-red-500/10 border-red-500'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    {result.status === 'success' ? (
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                    )}
                    <div>
                      <p className="text-white">{result.message}</p>
                      {result.details && (
                        <p className="text-sm text-slate-400 mt-1">{result.details}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Troubleshooting
