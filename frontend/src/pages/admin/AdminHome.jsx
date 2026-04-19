import { useEffect, useState } from 'react'
import AdminLayout from './AdminLayout'
import api from '../../hooks/api'

export default function AdminHome() {
  const [settings, setSettings] = useState({ 
    hero_title: "Hi, I'm Mohamed", 
    hero_subtitle: 'Agricultural Landscape Engineer', 
    hero_bio: '',
    profile_image: '' // NOUVEAU : pour stocker l'URL de l'image actuelle
  })
  const [selectedFile, setSelectedFile] = useState(null) // NOUVEAU : pour le nouveau fichier choisi
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    api.get('/settings').then(r => setSettings(r.data)).catch(() => {})
  }, [])

  async function save(e) {
    e.preventDefault(); 
    setSaving(true); 
    setMsg('')

    try {
      // NOUVEAU : On utilise FormData pour envoyer du texte ET un fichier
      const formData = new FormData();
      formData.append('hero_title', settings.hero_title);
      formData.append('hero_subtitle', settings.hero_subtitle);
      formData.append('hero_bio', settings.hero_bio);
      
      if (selectedFile) {
        formData.append('profile_image', selectedFile);
      }

      await api.put('/settings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      setMsg('✅ Homepage content & Photo updated!')
      // Rafraîchir les données pour voir la nouvelle image
      const r = await api.get('/settings');
      setSettings(r.data);
      setSelectedFile(null);
    } catch (e) { 
      setMsg('❌ Error saving: ' + e.message) 
    } finally { 
      setSaving(false); 
      setTimeout(() => setMsg(''), 3000) 
    }
  }

  return (
    <AdminLayout title="🏠 Edit Homepage">
      <div className="max-w-2xl">
        {msg && (
          <div className={`p-3 rounded-xl text-sm mb-5 ${msg.startsWith('✅') ? 'bg-teal-50 text-brand-teal' : 'bg-red-50 text-red-600'}`}>
            {msg}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm p-8">
          <p className="text-sm text-gray-500 mb-6">
            Edit the text and profile photo shown on your public homepage.
          </p>
          
          <form onSubmit={save} className="space-y-5">
            {/* NOUVEAU : SECTION PHOTO DE PROFIL */}
            <div className="flex items-center gap-6 p-4 bg-gray-50 rounded-xl mb-6">
              <div className="w-20 h-20 rounded-full bg-teal-100 flex-shrink-0 overflow-hidden border-2 border-white shadow-sm">
                {selectedFile ? (
                  <img src={URL.createObjectURL(selectedFile)} className="w-full h-full object-cover" alt="Preview" />
                ) : settings.profile_image ? (
                  <img src={`http://localhost:5000${settings.profile_image}`} className="w-full h-full object-cover" alt="Profile" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-teal-600 font-bold">MG</div>
                )}
              </div>
              <div className="flex-1">
                <label className="label">Profile Photo</label>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                />
              </div>
            </div>

            <div>
              <label className="label">Hero Title</label>
              <input className="input" value={settings.hero_title || ''}
                onChange={e => setSettings(p => ({ ...p, hero_title: e.target.value }))} />
            </div>
            <div>
              <label className="label">Subtitle / Role</label>
              <input className="input" value={settings.hero_subtitle || ''}
                onChange={e => setSettings(p => ({ ...p, hero_subtitle: e.target.value }))} />
            </div>
            <div>
              <label className="label">Bio / About Text</label>
              <textarea className="input h-40 resize-y" value={settings.hero_bio || ''}
                onChange={e => setSettings(p => ({ ...p, hero_bio: e.target.value }))} />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={saving}>
              {saving ? 'Saving…' : '💾 Save Homepage Content'}
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  )
}