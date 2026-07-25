import React, { useState } from 'react'
import Modal from './Modal'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { User, Mail, ArrowRight, ShieldCheck, Check, Plus, Loader2, ChevronDown } from 'lucide-react'

const GOOGLE_PRESET_ACCOUNTS = [
  {
    name: 'Deeksha K',
    email: 'kdeeksha918@gmail.com',
    avatar: 'https://ui-avatars.com/api/?name=Deeksha+K&background=0284c7&color=fff',
  },
  {
    name: 'Deeksha Amin (Work)',
    email: 'deeksha.enterprise@gmail.com',
    avatar: 'https://ui-avatars.com/api/?name=Deeksha+Enterprise&background=4285f4&color=fff',
  },
]

const GoogleAuthModal = ({ isOpen, onClose }) => {
  const { googleLogin } = useAuth()
  const { showSuccess, showError } = useToast()

  const [step, setStep] = useState('chooser') // 'chooser', 'consent', 'custom', 'loading'
  const [selectedAccount, setSelectedAccount] = useState(GOOGLE_PRESET_ACCOUNTS[0])
  const [customEmail, setCustomEmail] = useState('')
  const [customName, setCustomName] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSelectAccount = (acc) => {
    setSelectedAccount(acc)
    setStep('consent') // Proceed to Google Scope Consent Screen (Step 2 in screenshot!)
  }

  const handleCompleteGoogleLogin = async () => {
    setLoading(true)
    try {
      // Simulate OAuth token exchange
      await new Promise((resolve) => setTimeout(resolve, 800))
      await googleLogin(selectedAccount.email, selectedAccount.name, selectedAccount.avatar)
      showSuccess(`Signed in with Google as ${selectedAccount.email}!`)
      onClose()
      setStep('chooser')
    } catch (err) {
      showError(err.response?.data?.error || 'Google authentication failed')
    } finally {
      setLoading(false)
    }
  }

  const handleCustomSubmit = (e) => {
    e.preventDefault()
    if (!customEmail.trim()) return

    const email = customEmail.trim()
    const name = customName.trim() || email.split('@')[0]
    const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=ea4335&color=fff`

    handleSelectAccount({ name, email, avatar })
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Sign in – Google accounts">
      <div className="space-y-5 bg-slate-950 text-slate-100 p-1 rounded-xl">
        {/* Google Header */}
        <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
          <svg className="w-6 h-6" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span className="text-sm font-bold text-white">Sign in with Google</span>
        </div>

        {loading ? (
          <div className="py-12 text-center space-y-3">
            <Loader2 className="w-8 h-8 text-blue-400 animate-spin mx-auto" />
            <p className="text-sm font-semibold text-white">Connecting to Google Accounts...</p>
            <p className="text-xs text-slate-400">Completing sign in for {selectedAccount?.email}</p>
          </div>
        ) : step === 'chooser' ? (
          /* STEP 1: Account Chooser Screen (Matching Screenshot 2!) */
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Choose an account</h2>
              <p className="text-xs text-slate-400 mt-1">
                to continue to <span className="text-blue-400 font-semibold">Enterprise DataProtect</span>
              </p>
            </div>

            {/* Account Options */}
            <div className="space-y-2">
              {GOOGLE_PRESET_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleSelectAccount(acc)}
                  className="w-full flex items-center space-x-3.5 p-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-800 transition-all text-left group"
                >
                  <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm border border-blue-400">
                    {acc.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors truncate">
                      {acc.name}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono truncate">{acc.email}</p>
                  </div>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setStep('custom')}
                className="w-full flex items-center space-x-3.5 p-3 rounded-xl border border-slate-800 bg-slate-900/40 hover:bg-slate-800 transition-all text-left"
              >
                <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-300">Use another account</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed pt-2">
              Before using this app, you can review Enterprise DataProtect's Privacy Policy and Terms of Service.
            </p>
          </div>
        ) : step === 'consent' ? (
          /* STEP 2: Google Consent Screen (Matching Screenshot 3!) */
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Sign in to Enterprise DataProtect</h2>
              
              {/* Account Dropdown Pill */}
              <div className="mt-3 inline-flex items-center space-x-2 bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-full text-xs text-slate-200">
                <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center text-[10px] font-bold text-white">
                  {selectedAccount?.name.charAt(0)}
                </div>
                <span className="font-mono text-xs">{selectedAccount?.email}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </div>
            </div>

            {/* Scope Grant Information */}
            <div className="space-y-3 pt-2">
              <p className="text-xs font-semibold text-slate-300">
                Google will allow Enterprise DataProtect to access this info about you:
              </p>

              <div className="space-y-3 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                <div className="flex items-start space-x-3">
                  <User className="w-4 h-4 text-blue-400 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-white">{selectedAccount?.name}</p>
                    <p className="text-[11px] text-slate-400">Name and profile picture</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 pt-2 border-t border-slate-800/80">
                  <Mail className="w-4 h-4 text-blue-400 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-white font-mono">{selectedAccount?.email}</p>
                    <p className="text-[11px] text-slate-400">Email address</p>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Review Enterprise DataProtect's privacy policy and Terms of Service to understand how Enterprise DataProtect will process and protect your data.
            </p>

            {/* Consent Action Buttons */}
            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setStep('chooser')}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCompleteGoogleLogin}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-md transition-all flex items-center space-x-2"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          /* Custom Email Entry Form */
          <form onSubmit={handleCustomSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Google Account Email <span className="text-rose-400 font-bold">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="kdeeksha918@gmail.com"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Your Full Name (Optional)</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="e.g. Deeksha K"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => setStep('chooser')}
                className="text-xs text-slate-400 hover:text-white font-medium"
              >
                Back to Account List
              </button>

              <button
                type="submit"
                disabled={!customEmail.trim()}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg transition-all flex items-center space-x-2"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  )
}

export default GoogleAuthModal
