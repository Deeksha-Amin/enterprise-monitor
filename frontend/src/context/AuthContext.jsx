import React, { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('auth_token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCurrentUser()
  }, [token])

  const fetchCurrentUser = async () => {
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      const res = await api.getMe()
      if (res.data?.user) {
        setUser(res.data.user)
      } else {
        setUser(null)
      }
    } catch (err) {
      console.error('Failed to fetch current user profile:', err)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }


  const login = async (email, password) => {
    const res = await api.login({ email, password })
    const { user: userData, token: userToken } = res.data
    localStorage.setItem('auth_token', userToken)
    setToken(userToken)
    setUser(userData)
    return res.data
  }

  const signup = async (email, password, name) => {
    const res = await api.signup({ email, password, name })
    const { user: userData, token: userToken } = res.data
    localStorage.setItem('auth_token', userToken)
    setToken(userToken)
    setUser(userData)
    return res.data
  }

  const googleLogin = async (email, name, avatarUrl) => {
    const res = await api.googleLogin({ email, name, avatar_url: avatarUrl })
    const { user: userData, token: userToken } = res.data
    localStorage.setItem('auth_token', userToken)
    setToken(userToken)
    setUser(userData)
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('auth_token')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        signup,
        googleLogin,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
