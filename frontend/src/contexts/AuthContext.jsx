import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, tokenStorage } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadSession = useCallback(async () => {
    if (!tokenStorage.get()) {
      setUser(null)
      setLoading(false)
      return null
    }
    try {
      const profil = await api.me()
      setUser(profil)
      return profil
    } catch {
      tokenStorage.clear()
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSession()
  }, [loadSession])

  // Sur 401 (expiration ou révocation), tente un renouvellement avant de déconnecter
  useEffect(() => {
    const handleUnauthorized = async () => {
      try {
        await api.refresh()
        await loadSession()
      } catch {
        tokenStorage.clear()
        setUser(null)
      }
    }
    window.addEventListener('sigis:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('sigis:unauthorized', handleUnauthorized)
  }, [loadSession])

  const login = useCallback(async (username, password, portal = null, remember = false) => {
    await api.login(username, password, portal, remember)
    const profil = await api.me()
    setUser(profil)
    return profil
  }, [])

  const logout = useCallback(async () => {
    await api.logout()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshSession: loadSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider')
  return ctx
}
