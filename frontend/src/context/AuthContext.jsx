import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token'))
  const [admin, setAdmin]  = useState(() => {
    try { return JSON.parse(localStorage.getItem('admin_info')) } catch { return null }
  })

  function login(token, info) {
    localStorage.setItem('admin_token', token)
    localStorage.setItem('admin_info', JSON.stringify(info))
    setToken(token)
    setAdmin(info)
  }

  function logout() {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_info')
    setToken(null)
    setAdmin(null)
  }

  return (
    <AuthContext.Provider value={{ token, admin, login, logout, isAdmin: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
