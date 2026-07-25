import React from 'react'
import {
  Shield,
  Database,
  RotateCcw,
  HardDrive,
  Copy,
  Cpu,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
  Layers,
  BarChart3,
  Clock,
} from 'lucide-react'

const Landing = ({ onOpenLogin, onOpenSignup }) => {
  return (
    <div className="space-y-16 py-6 max-w-6xl mx-auto">
      {/* Hero Header Section */}
      <div className="text-center space-y-6 pt-4">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
          <span>Next-Gen Enterprise Backup & Disaster Recovery Platform</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight leading-tight max-w-4xl mx-auto">
          Secure, Fast & Automated <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
            Enterprise Data Protection
          </span>
        </h1>

        <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto font-normal leading-relaxed">
          Enterprise-grade backup architecture featuring Full, Incremental, and Differential backups,
          SHA-256 deduplication, live RAID protection, and instant 1-click recovery.
        </p>


        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <button
            onClick={() => onOpenSignup()}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-xl shadow-blue-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>Get Started & Register</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => onOpenLogin()}
            className="flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-sm px-6 py-3.5 rounded-xl transition-all hover:border-slate-600"
          >
            <Lock className="w-4 h-4 text-blue-400" />
            <span>Sign In to Account</span>
          </button>
        </div>

      </div>


      {/* Main Features Grid */}
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white">Core Platform Capabilities</h2>
          <p className="text-slate-400 text-xs mt-1">Sign in to unlock all management modules and live tools</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 space-y-3 hover:border-slate-700 transition-all">
            <div className="p-3 bg-blue-600/10 rounded-xl border border-blue-500/20 text-blue-400 w-fit">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Advanced Backup Types</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Create Full, Incremental, and Differential backup chains. Track parent references and storage savings automatically.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 space-y-3 hover:border-slate-700 transition-all">
            <div className="p-3 bg-emerald-600/10 rounded-xl border border-emerald-500/20 text-emerald-400 w-fit">
              <RotateCcw className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Instant Disaster Recovery</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              4-step recovery wizard with granular file-level restore, failure diagnostics, auto-retry, and custom target destination.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 space-y-3 hover:border-slate-700 transition-all">
            <div className="p-3 bg-purple-600/10 rounded-xl border border-purple-500/20 text-purple-400 w-fit">
              <HardDrive className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Storage & RAID Simulator</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Live Linux ext4 and drive partition metrics, SHA-256 block deduplication, and visual RAID 0, 1, 5, 6, 10 fault-tolerance engine.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 space-y-3 hover:border-slate-700 transition-all">
            <div className="p-3 bg-indigo-600/10 rounded-xl border border-indigo-500/20 text-indigo-400 w-fit">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Live Health Dashboard</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Real-time 3-second auto-refresh dashboard with Recharts graphs, backup success rate widgets, and total storage saved metrics.
            </p>
          </div>

          {/* Card 5 */}
          <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 space-y-3 hover:border-slate-700 transition-all">
            <div className="p-3 bg-amber-600/10 rounded-xl border border-amber-500/20 text-amber-400 w-fit">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Automated Retention & Scheduling</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Cron-based background task scheduler and automated 6-hour retention policy cleanup to keep your backup repo clean.
            </p>
          </div>

          {/* Card 6 */}
          <div className="bg-slate-900/80 p-6 rounded-2xl border border-slate-800 space-y-3 hover:border-slate-700 transition-all">
            <div className="p-3 bg-rose-600/10 rounded-xl border border-rose-500/20 text-rose-400 w-fit">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Audit Logs & Diagnostics</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dedicated job log viewer with text export downloads, active alerts center, and automated system troubleshooting tools.
            </p>
          </div>
        </div>
      </div>

      {/* Lock Banner */}
      <div className="bg-gradient-to-r from-blue-950/60 via-slate-900 to-purple-950/60 p-8 rounded-2xl border border-slate-800 text-center space-y-4 shadow-2xl">
        <Shield className="w-10 h-10 text-blue-400 mx-auto" />
        <h3 className="text-xl font-bold text-white">Ready to Protect Your Enterprise Data?</h3>
        <p className="text-slate-400 text-xs max-w-lg mx-auto">
          Sign up with your email or log in with Google to unlock full access to all backups, storage analyzers, and health metrics.
        </p>
        <button
          onClick={() => onOpenSignup()}
          className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-lg transition-all"
        >
          Create Free Account Now
        </button>
      </div>
    </div>
  )
}

export default Landing
