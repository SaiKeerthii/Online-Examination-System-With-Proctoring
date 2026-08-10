import { createContext, useContext, useEffect, useState } from 'react'
import { authApi, getToken, setToken } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    async function loadUser() {
      if (!getToken()) {
        setReady(true)
        return
      }
      try {
        const { user: me } = await authApi.me()
        setUser(me)
      } catch {
        setToken(null)
      } finally {
        setReady(true)
      }
    }
    loadUser()
  }, [])

  const login = async (email, password) => {
    try {
      const { token, user: loggedIn } = await authApi.login(email, password)
      setToken(token)
      setUser(loggedIn)
      return { ok: true, user: loggedIn }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  }

  const register = async ({ name, email, password, role }) => {
    try {
      const { token, user: registered } = await authApi.register({
        name,
        email,
        password,
        role,
      })
      setToken(token)
      setUser(registered)
      return { ok: true, user: registered }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ user, ready, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
