import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../hooks/api'

export default function AdminLogin() {
  const { login }  = useAuth()
  const navigate   = useNavigate()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const [showPw,   setShowPw]   = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const { data } = await api.post('/auth/login', {
        email:    email.trim().toLowerCase(),
        password: password,
      })
      login(data.token, { email: data.email, name: data.name })
      navigate('/admin')
    } catch (err) {
      setError(err.response?.data?.error || 'Connection error — make sure the backend is running on port 5000')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-dark to-gray-800 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md fade-in">

        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-brand-teal mx-auto flex items-center justify-center text-white text-2xl font-black mb-4">
            MG
          </div>
          <h1 className="text-2xl font-black text-brand-dark">Admin Login</h1>
          <p className="text-gray-400 text-sm mt-1">Mohamed Gemaay Portfolio</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm mb-5">
            ❌ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Email Address</label>
            <input className="input" type="email" required autoFocus
              placeholder="gemaaymohamed@gmail.com"
              value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label">Password</label>
            <div className="relative">
              <input className="input pr-12" required
                type={showPw ? 'text' : 'password'}
                placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} />
              <button type="button"
                onClick={() => setShowPw(p => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                {showPw ? '🙈' : '👁'}
              </button>
            </div>
          </div>
          <button type="submit" className="btn-primary w-full py-3 text-base" disabled={loading}>
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                Signing in…
              </span>
            ) : '🔑 Sign In'}
          </button>
        </form>

        <div className="mt-6 p-4 bg-gray-50 rounded-xl text-xs text-gray-400">
          <p className="font-semibold text-gray-500 mb-1">⚠️ Before logging in, make sure:</p>
          <p>1. The backend is running: <code className="bg-gray-200 px-1 rounded">npm start</code> in the backend folder</p>
          <p className="mt-1">2. Default credentials: email from .env + password from .env</p>
        </div>
      </div>
    </div>
  )
}
