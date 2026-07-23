import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Database, AlertTriangle, HardDrive, Wrench } from 'lucide-react'

const Navbar = () => {
  const location = useLocation()

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/backups', label: 'Backups', icon: Database },
    { path: '/alerts', label: 'Alerts', icon: AlertTriangle },
    { path: '/storage', label: 'Storage', icon: HardDrive },
    { path: '/troubleshooting', label: 'Troubleshooting', icon: Wrench },
  ]

  return (
    <nav className="bg-slate-800 border-b border-slate-700">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <LayoutDashboard className="w-8 h-8 text-blue-500" />
            <span className="text-xl font-bold text-white">Enterprise Monitor</span>
          </div>
          <div className="flex space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
