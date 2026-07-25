import React from 'react'
import { Loader2 } from 'lucide-react'

const LoadingSpinner = ({ message = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-12 text-slate-400">
    <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-3" />
    <p>{message}</p>
  </div>
)

export default LoadingSpinner
