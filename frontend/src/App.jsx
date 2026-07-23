import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Backups from './pages/Backups'
import Alerts from './pages/Alerts'
import Storage from './pages/Storage'
import Troubleshooting from './pages/Troubleshooting'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-900">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/backups" element={<Backups />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/storage" element={<Storage />} />
            <Route path="/troubleshooting" element={<Troubleshooting />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
