import { useEffect, useState } from 'react'
import AdminLayout from './AdminLayout'
import api from '../../hooks/api'

const EMPTY = { title:'', description:'', icon:'⚙️', color:'#4BBAB5', sort_order:0, image:null, file:null }
const COLORS = ['#4BBAB5','#4A7C59','#2E6B8A','#B97A2A','#6B3FA0','#C0392B','#E84040','#F5A623','#2A8A4A','#1A1A1A']

export default function AdminSkills() {
  const [skills,  setSkills]  = useState([])
  const [modal,   setModal]   = useState(false)
  const [editing, setEditing] = useState(null)
  const [form,    setForm]    = useState(EMPTY)
  const [imgPrev, setImgPrev] = useState(null)
  const [saving,  setSaving]  = useState(false)
  const [msg,     setMsg]     = useState('')

  useEffect(() => { fetch() }, [])

  async function fetch() {
    const { data } = await api.get('/skills')
    setSkills(data)
  }

  function openNew() {
    setEditing(null); setForm(EMPTY); setImgPrev(null); setModal(true); setMsg('')
  }

  function openEdit(s) {
    setEditing(s)
    setForm({ title:s.title, description:s.description||'', icon:s.icon||'⚙️',
              color:s.color||'#4BBAB5', sort_order:s.sort_order||0, image:null, file:null })
    setImgPrev(s.image_url||null)
    setModal(true); setMsg('')
  }

  function handleImg(e)  { const f=e.target.files[0]; if(!f) return; setForm(p=>({...p,image:f})); setImgPrev(URL.createObjectURL(f)) }
  function handleFile(e) { const f=e.target.files[0]; if(!f) return; setForm(p=>({...p,file:f})) }

  async function save(e) {
    e.preventDefault(); setSaving(true); setMsg('')
    const fd = new FormData()
    Object.entries(form).forEach(([k,v]) => {
      if (k==='image'||k==='file') { if(v) fd.append(k,v) }
      else fd.append(k, v)
    })
    try {
      if (editing) await api.put(`/skills/${editing.id}`, fd, { headers:{'Content-Type':'multipart/form-data'} })
      else         await api.post('/skills', fd,            { headers:{'Content-Type':'multipart/form-data'} })
      setMsg('✅ Saved!')
      fetch()
      setTimeout(() => { setModal(false); setMsg('') }, 700)
    } catch (err) { setMsg('❌ ' + (err.response?.data?.error||'Error')) }
    finally { setSaving(false) }
  }

  async function del(id, title) {
    if (!confirm(`Delete skill "${title}"?`)) return
    await api.delete(`/skills/${id}`)
    fetch()
  }

  return (
    <AdminLayout title="⚙️ Skills Management">
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-500 text-sm">{skills.length} skill(s) — visitors can click each skill to see details</p>
        <button onClick={openNew} className="btn-primary">➕ Add Skill</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {skills.map(s => (
          <div key={s.id} className="bg-white rounded-2xl shadow-sm overflow-hidden border hover:shadow-md transition">
            {/* Color header */}
            <div className="h-2" style={{ background: s.color }} />
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-3xl">{s.icon}</span>
                  <div>
                    <h3 className="font-bold text-brand-dark">{s.title}</h3>
                    <p className="text-xs text-gray-400">Updated: {new Date(s.updated_at).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-500 mt-2 line-clamp-2">{s.description}</p>
              <div className="flex gap-2 mt-3 flex-wrap">
                {s.image_url && <span className="text-xs bg-teal-50 text-brand-teal px-2 py-0.5 rounded-full">📷 Image</span>}
                {s.file_url  && <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">📎 File</span>}
              </div>
              <div className="flex gap-2 mt-3 pt-3 border-t">
                <button onClick={() => openEdit(s)}
                  className="flex-1 text-xs bg-teal-50 text-brand-teal py-1.5 rounded-lg hover:bg-teal-100 font-medium">
                  ✏️ Edit
                </button>
                <button onClick={() => del(s.id, s.title)}
                  className="flex-1 text-xs bg-red-50 text-red-500 py-1.5 rounded-lg hover:bg-red-100 font-medium">
                  🗑 Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-lg p-8 mt-4 mb-4 shadow-2xl">
            <h2 className="text-xl font-black mb-5 text-brand-dark">
              {editing ? '✏️ Edit Skill' : '➕ New Skill'}
            </h2>
            {msg && (
              <div className={`p-3 rounded-xl text-sm mb-4 ${msg.startsWith('✅') ? 'bg-teal-50 text-brand-teal' : 'bg-red-50 text-red-600'}`}>
                {msg}
              </div>
            )}
            <form onSubmit={save} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Icon (emoji) *</label>
                  <input className="input text-2xl" required maxLength={4}
                    value={form.icon} onChange={e => setForm(p=>({...p, icon:e.target.value}))} />
                </div>
                <div>
                  <label className="label">Order</label>
                  <input className="input" type="number" min="0"
                    value={form.sort_order} onChange={e => setForm(p=>({...p, sort_order:e.target.value}))} />
                </div>
              </div>
              <div>
                <label className="label">Title *</label>
                <input className="input" required placeholder="Smart Irrigation"
                  value={form.title} onChange={e => setForm(p=>({...p, title:e.target.value}))} />
              </div>
              <div>
                <label className="label">Description (visible to visitors)</label>
                <textarea className="input h-28 resize-none"
                  placeholder="Detailed description about this skill, your experience, tools used…"
                  value={form.description} onChange={e => setForm(p=>({...p, description:e.target.value}))} />
              </div>
              {/* Color picker */}
              <div>
                <label className="label">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map(c => (
                    <button key={c} type="button"
                      onClick={() => setForm(p=>({...p, color:c}))}
                      className={`w-7 h-7 rounded-full border-2 transition ${form.color===c ? 'border-gray-800 scale-110' : 'border-transparent'}`}
                      style={{ background: c }} />
                  ))}
                  <input type="color" value={form.color}
                    onChange={e => setForm(p=>({...p, color:e.target.value}))}
                    className="w-7 h-7 rounded-full cursor-pointer border-0 p-0" />
                </div>
              </div>
              {/* Image */}
              <div>
                <label className="label">Reference Image (optional — from your PC/phone)</label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-3 text-center">
                  {imgPrev && <img src={imgPrev} alt="" className="h-32 mx-auto object-contain rounded-lg mb-2" />}
                  <input type="file" accept="image/*" id="sImg" className="hidden" onChange={handleImg} />
                  <label htmlFor="sImg" className="btn-secondary text-xs cursor-pointer">
                    📷 {imgPrev ? 'Change Image' : 'Upload Image'}
                  </label>
                </div>
              </div>
              {/* File */}
              <div>
                <label className="label">Attached File (optional — PDF, doc…)</label>
                <div className="border border-gray-200 rounded-xl p-3 flex items-center gap-3">
                  <input type="file" id="sFile" className="hidden" onChange={handleFile} />
                  <label htmlFor="sFile" className="btn-secondary text-xs cursor-pointer">📎 Choose File</label>
                  {form.file && <span className="text-xs text-gray-500">{form.file.name}</span>}
                  {!form.file && editing?.file_url && <span className="text-xs text-brand-teal">File already attached</span>}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1" disabled={saving}>
                  {saving ? 'Saving…' : editing ? '💾 Update Skill' : '✅ Add Skill'}
                </button>
                <button type="button" onClick={() => setModal(false)} className="btn-secondary px-5">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
