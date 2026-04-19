import { useEffect, useState } from 'react'
import AdminLayout from './AdminLayout'
import api from '../../hooks/api'

export default function AdminAdmins() {
  const [admins,  setAdmins]  = useState([])
  const [form,    setForm]    = useState({ name:'', email:'', password:'' })
  const [saving,  setSaving]  = useState(false)
  const [msg,     setMsg]     = useState('')
  const [cpForm,  setCpForm]  = useState({ oldPassword:'', newPassword:'', confirm:'' })
  const [cpMsg,   setCpMsg]   = useState('')

  useEffect(() => { fetchAdmins() }, [])

  async function fetchAdmins() {
    const { data } = await api.get('/auth/admins')
    setAdmins(data)
  }

  async function addAdmin(e) {
    e.preventDefault(); setSaving(true); setMsg('')
    try {
      await api.post('/auth/admins', form)
      setMsg('✅ Admin account created!')
      setForm({ name:'', email:'', password:'' })
      fetchAdmins()
    } catch (err) { setMsg('❌ ' + (err.response?.data?.error || 'Error')) }
    finally { setSaving(false) }
  }

  async function deleteAdmin(id, email) {
    if (!confirm(`Delete admin "${email}"?`)) return
    try {
      await api.delete(`/auth/admins/${id}`)
      fetchAdmins()
    } catch (err) { alert(err.response?.data?.error || 'Error') }
  }

  async function changePassword(e) {
    e.preventDefault(); setCpMsg('')
    if (cpForm.newPassword !== cpForm.confirm) { setCpMsg('❌ Passwords do not match'); return }
    try {
      await api.post('/auth/change-password', { oldPassword: cpForm.oldPassword, newPassword: cpForm.newPassword })
      setCpMsg('✅ Password changed!')
      setCpForm({ oldPassword:'', newPassword:'', confirm:'' })
    } catch (err) { setCpMsg('❌ ' + (err.response?.data?.error || 'Error')) }
  }

  return (
    <AdminLayout title="👤 Admin Accounts">
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl">

        {/* Existing admins */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="font-black text-lg mb-4 text-brand-dark">Current Admin Accounts</h2>
          <div className="space-y-3">
            {admins.map(a => (
              <div key={a.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-semibold text-sm">{a.name}</p>
                  <p className="text-xs text-gray-400">{a.email}</p>
                  <p className="text-xs text-gray-300">Since {new Date(a.created_at).toLocaleDateString()}</p>
                </div>
                {admins.length > 1 && (
                  <button onClick={() => deleteAdmin(a.id, a.email)}
                    className="text-xs bg-red-50 text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-100">
                    🗑 Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Add new admin */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="font-black text-lg mb-4 text-brand-dark">Add Admin Account</h2>
          <p className="text-sm text-gray-400 mb-4">You can create up to 3 admin accounts.</p>
          {msg && (
            <div className={`p-3 rounded-xl text-sm mb-4 ${msg.startsWith('✅') ? 'bg-teal-50 text-brand-teal' : 'bg-red-50 text-red-600'}`}>
              {msg}
            </div>
          )}
          <form onSubmit={addAdmin} className="space-y-3">
            <div>
              <label className="label">Name</label>
              <input className="input" required placeholder="Admin Name"
                value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))} />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" required type="email" placeholder="admin@email.com"
                value={form.email} onChange={e => setForm(p=>({...p,email:e.target.value}))} />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" required type="password" placeholder="Strong password"
                value={form.password} onChange={e => setForm(p=>({...p,password:e.target.value}))} />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={saving}>
              {saving ? 'Creating…' : '➕ Create Admin Account'}
            </button>
          </form>
        </div>

        {/* Change own password */}
        <div className="bg-white rounded-2xl shadow-sm p-6 md:col-span-2">
          <h2 className="font-black text-lg mb-4 text-brand-dark">🔑 Change My Password</h2>
          {cpMsg && (
            <div className={`p-3 rounded-xl text-sm mb-4 ${cpMsg.startsWith('✅') ? 'bg-teal-50 text-brand-teal' : 'bg-red-50 text-red-600'}`}>
              {cpMsg}
            </div>
          )}
          <form onSubmit={changePassword} className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="label">Current Password</label>
              <input className="input" required type="password"
                value={cpForm.oldPassword} onChange={e => setCpForm(p=>({...p,oldPassword:e.target.value}))} />
            </div>
            <div>
              <label className="label">New Password</label>
              <input className="input" required type="password"
                value={cpForm.newPassword} onChange={e => setCpForm(p=>({...p,newPassword:e.target.value}))} />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input className="input" required type="password"
                value={cpForm.confirm} onChange={e => setCpForm(p=>({...p,confirm:e.target.value}))} />
            </div>
            <div className="md:col-span-3">
              <button type="submit" className="btn-primary">🔑 Update Password</button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  )
}
