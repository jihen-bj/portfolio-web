import { useEffect, useState } from 'react'
import AdminLayout from './AdminLayout'
import api from '../../hooks/api'

export default function AdminCV() {
  const [sections,  setSections]  = useState([])
  const [certs,     setCerts]     = useState([])
  const [certModal, setCertModal] = useState(false)
  const [editCert,  setEditCert]  = useState(null)
  const [certForm,  setCertForm]  = useState({ title:'', description:'', date_obtained:'', issuer:'', image:null })
  const [preview,   setPreview]   = useState(null)
  const [saving,    setSaving]    = useState(false)
  const [msg,       setMsg]       = useState('')

  useEffect(() => { fetchAll() }, [])

  async function fetchAll() {
    const [s, c] = await Promise.all([api.get('/cv'), api.get('/cv/certificates')])
    setSections(s.data)
    setCerts(c.data)
  }

  async function saveSection(id, content) {
    try {
      await api.put(`/cv/${id}`, { content })
      setMsg('✅ Section saved!'); setTimeout(() => setMsg(''), 2000)
    } catch { setMsg('❌ Error saving') }
  }

  function openNewCert() { setEditCert(null); setCertForm({ title:'', description:'', date_obtained:'', issuer:'', image:null }); setPreview(null); setCertModal(true) }
  function openEditCert(c) { setEditCert(c); setCertForm({ title:c.title, description:c.description||'', date_obtained:c.date_obtained||'', issuer:c.issuer||'', image:null }); setPreview(c.image_url||null); setCertModal(true) }
  function handleImg(e) { const f=e.target.files[0]; if(!f) return; setCertForm(p=>({...p,image:f})); setPreview(URL.createObjectURL(f)) }

  async function saveCert(e) {
    e.preventDefault(); setSaving(true)
    const fd = new FormData()
    Object.entries(certForm).forEach(([k,v]) => { if(k==='image'){if(v) fd.append('image',v)} else fd.append(k,v) })
    try {
      if (editCert) await api.put(`/cv/certificates/${editCert.id}`, fd, { headers:{'Content-Type':'multipart/form-data'} })
      else          await api.post('/cv/certificates', fd,            { headers:{'Content-Type':'multipart/form-data'} })
      fetchAll(); setTimeout(() => setCertModal(false), 500)
    } catch { setMsg('❌ Error') } finally { setSaving(false) }
  }

  async function deleteCert(id) {
    if (!confirm('Delete this certificate?')) return
    await api.delete(`/cv/certificates/${id}`); fetchAll()
  }

  const sLabel = {
    profile:'👤 Profile Bio',
    experience_1:'🏢 Job 1 (Lotus Landscape) — JSON format',
    experience_2:'🏢 Job 2 (EMS Group) — JSON format',
    education_1:'🎓 Education 1 — JSON format',
    education_2:'🎓 Education 2 — JSON format',
    skills:'⚙️ Key Skills — JSON array ["skill1","skill2"]',
    languages:'🌐 Languages — JSON array ["Arabic: Native",…]',
    software:'💻 Software — JSON array ["AutoCAD","RainCAD"]',
    interests:'🌱 Interests — JSON array',
  }

  return (
    <AdminLayout title="📄 CV & Certifications">
      {msg && <div className={`p-3 rounded-xl text-sm mb-5 ${msg.startsWith('✅')?'bg-teal-50 text-brand-teal':'bg-red-50 text-red-600'}`}>{msg}</div>}

      {/* CV Sections */}
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
        <h2 className="font-black text-lg text-brand-dark mb-2">CV Content</h2>
        <p className="text-sm text-gray-400 mb-5">Click any section to expand and edit. Changes appear instantly on the public CV page.</p>
        <div className="space-y-3">
          {sections.map(s => (
            <CVSection key={s.id} label={sLabel[s.section]||s.section} initial={s.content} onSave={v => saveSection(s.id, v)} />
          ))}
        </div>
      </div>

      {/* Certificates */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-black text-lg text-brand-dark">🏅 Certifications</h2>
            <p className="text-sm text-gray-400">Upload scanned certificate images from your PC or phone</p>
          </div>
          <button onClick={openNewCert} className="btn-primary text-sm">➕ Add Certificate</button>
        </div>
        {certs.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No certificates yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {certs.map(c => (
              <div key={c.id} className="border rounded-2xl p-4 flex gap-4 hover:border-brand-teal transition">
                {c.image_url
                  ? <img src={c.image_url} alt={c.title} className="w-20 h-20 object-cover rounded-xl flex-shrink-0"/>
                  : <div className="w-20 h-20 bg-teal-50 rounded-xl flex items-center justify-center text-3xl flex-shrink-0">🏅</div>
                }
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm">{c.title}</p>
                  {c.issuer && <p className="text-brand-teal text-xs">{c.issuer}</p>}
                  {c.date_obtained && <p className="text-gray-400 text-xs">{c.date_obtained}</p>}
                  {c.description && <p className="text-gray-500 text-xs mt-1 line-clamp-2">{c.description}</p>}
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => openEditCert(c)} className="text-xs bg-teal-50 text-brand-teal px-2 py-1 rounded-lg hover:bg-teal-100">✏️ Edit</button>
                    <button onClick={() => deleteCert(c.id)} className="text-xs bg-red-50 text-red-500 px-2 py-1 rounded-lg hover:bg-red-100">🗑</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Certificate modal */}
      {certModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
            <h2 className="text-xl font-black mb-5">{editCert ? '✏️ Edit Certificate' : '➕ New Certificate'}</h2>
            <form onSubmit={saveCert} className="space-y-4">
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center">
                {preview ? <img src={preview} alt="" className="h-32 mx-auto object-contain rounded-lg mb-2"/> : <p className="text-gray-400 text-sm py-4">Upload scan (from PC or phone)</p>}
                <input type="file" accept="image/*,application/pdf" className="hidden" id="cImg" onChange={handleImg}/>
                <label htmlFor="cImg" className="btn-secondary text-xs cursor-pointer">📷 {preview ? 'Change' : 'Upload Scan'}</label>
              </div>
              <div><label className="label">Title *</label><input className="input" required value={certForm.title} onChange={e=>setCertForm(p=>({...p,title:e.target.value}))}/></div>
              <div><label className="label">Issuer / Organization</label><input className="input" placeholder="e.g. Ministry of Agriculture" value={certForm.issuer} onChange={e=>setCertForm(p=>({...p,issuer:e.target.value}))}/></div>
              <div><label className="label">Date Obtained</label><input className="input" placeholder="February 2023" value={certForm.date_obtained} onChange={e=>setCertForm(p=>({...p,date_obtained:e.target.value}))}/></div>
              <div><label className="label">Description</label><textarea className="input h-20 resize-none" value={certForm.description} onChange={e=>setCertForm(p=>({...p,description:e.target.value}))}/></div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving?'Saving…':'💾 Save'}</button>
                <button type="button" onClick={()=>setCertModal(false)} className="btn-secondary px-5">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}

function CVSection({ label, initial, onSave }) {
  const [open,   setOpen]   = useState(false)
  const [value,  setValue]  = useState(initial)
  const [saving, setSaving] = useState(false)
  const [ok,     setOk]     = useState(false)

  async function save() {
    setSaving(true)
    await onSave(value)
    setSaving(false); setOk(true); setOpen(false)
    setTimeout(() => setOk(false), 2000)
  }

  return (
    <div className="border rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-3 hover:bg-gray-50 text-left transition">
        <span className="font-medium text-sm">{label}</span>
        <span className="text-xs text-gray-400">{ok ? '✅ Saved' : open ? '▲ Close' : '▼ Edit'}</span>
      </button>
      {open && (
        <div className="px-5 pb-4 border-t bg-gray-50">
          <p className="text-xs text-gray-400 my-2">For lists use JSON: <code className="bg-gray-200 px-1 rounded">["item1","item2"]</code></p>
          <textarea className="input h-32 resize-y text-xs font-mono" value={value} onChange={e => setValue(e.target.value)}/>
          <div className="flex gap-2 mt-2">
            <button onClick={save} className="btn-primary text-sm" disabled={saving}>{saving ? 'Saving…' : '💾 Save'}</button>
            <button onClick={() => { setOpen(false); setValue(initial) }} className="btn-secondary text-sm">Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}
