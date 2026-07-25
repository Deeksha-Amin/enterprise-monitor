import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Database,
  RotateCcw,
  FileText,
  HardDrive,
  AlertTriangle,
  Wrench,
  Shield,
  LogOut,
  LogIn,
  UserPlus,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const Navbar = ({ onOpenLogin, onOpenSignup }) => {
  const location = useLocation()
  const { user, logout } = useAuth()
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/backups', label: 'Backups', icon: Database },
    { path: '/recovery-history', label: 'Recovery History', icon: RotateCcw },
    { path: '/job-logs', label: 'Job Logs', icon: FileText },
    { path: '/storage', label: 'Storage & RAID', icon: HardDrive },
    { path: '/alerts', label: 'Alerts', icon: AlertTriangle },
    { path: '/troubleshooting', label: 'Troubleshooting', icon: Wrench },
  ]

  return (
    <nav className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Title */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-xl text-white shadow-md shadow-blue-600/30">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold text-white tracking-tight">Enterprise DataProtect</span>
              <span className="text-[10px] text-blue-400 font-semibold block uppercase">Enterprise Backup & Recovery</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Nav links (Only shown after user logs in!) */}
            {user && (
              <div className="flex space-x-1 overflow-x-auto py-1">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = location.pathname === item.path
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Link>
                  )
                })}
              </div>
            )}

            {/* User Profile / Login Action Area */}
            <div className="relative border-l border-slate-800 pl-3">
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-slate-800 transition-all border border-slate-700/60"
                  >
                    <img
                      src={user.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}`}
                      alt={user.name}
                      className="w-7 h-7 rounded-lg object-cover border border-blue-500/40"
                    />
                    <span className="text-xs font-bold text-slate-200 hidden lg:inline max-w-[120px] truncate">
                      {user.name || user.email}
                    </span>
                  </button>

                  {/* Dropdown Menu */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50">
                      <div className="px-3 py-2 border-b border-slate-800">
                        <p className="text-xs font-bold text-white truncate">{user.name}</p>
                        <p className="text-[11px] text-slate-400 font-mono truncate">{user.email}</p>
                        <span className="inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 uppercase">
                          {user.provider} Auth
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false)
                          logout()
                        }}
                        className="w-full mt-1 flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={onOpenLogin}
                    className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold px-3 py-2 rounded-xl transition-all"
                  >
                    <LogIn className="w-4 h-4 text-blue-400" />
                    <span>Sign In</span>
                  </button>

                  <button
                    onClick={onOpenSignup}
                    className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-all shadow-md shadow-blue-600/20"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Register</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
