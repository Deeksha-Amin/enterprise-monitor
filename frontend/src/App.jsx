import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Landing from './pages/Landing'
import LoginModal from './components/LoginModal'
import Dashboard from './pages/Dashboard'
import Backups from './pages/Backups'
import RecoveryHistory from './pages/RecoveryHistory'
import JobLogs from './pages/JobLogs'
import Storage from './pages/Storage'
import Alerts from './pages/Alerts'
import Troubleshooting from './pages/Troubleshooting'

const AppContent = () => {
  const { isAuthenticated, loading } = useAuth()
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [initialAuthMode, setInitialAuthMode] = useState('login')

  const handleOpenLogin = () => {
    setInitialAuthMode('login')
    setIsAuthModalOpen(true)
  }

  const handleOpenSignup = () => {
    setInitialAuthMode('signup')
    setIsAuthModalOpen(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Initializing Enterprise Platform...
      </div>
    )
  }

  return (
    <Router>
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-600 selection:text-white">
        <Navbar onOpenLogin={handleOpenLogin} onOpenSignup={handleOpenSignup} />

        <main className="container mx-auto px-4 py-8">
          {!isAuthenticated ? (
            <Landing onOpenLogin={handleOpenLogin} onOpenSignup={handleOpenSignup} />
          ) : (
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/backups" element={<Backups />} />
              <Route path="/recovery-history" element={<RecoveryHistory />} />
              <Route path="/job-logs" element={<JobLogs />} />
              <Route path="/storage" element={<Storage />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/troubleshooting" element={<Troubleshooting />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          )}
        </main>

        <LoginModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          defaultMode={initialAuthMode}
        />
      </div>
    </Router>
  )
}

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ToastProvider>
  )
}

export default App
