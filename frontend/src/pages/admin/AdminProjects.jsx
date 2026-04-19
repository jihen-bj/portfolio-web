import { useEffect, useState } from 'react'
import AdminLayout from './AdminLayout'
import api from '../../hooks/api'

const EMPTY = { title:'', short_desc:'', description:'', link:'', tags:'', date_project:'', company:'', start_date:'', image:null }

export default function AdminProjects() {
  const [projects, setProjects] = useState([])
  const [modal,    setModal]    = useState(false)
  const [editing,  setEditing]  = useState(null)
  const [form,     setForm]     = useState(EMPTY)
  const [preview,  setPreview]  = useState(null)
  const [saving,   setSaving]   = useState(false)
  const [msg,      setMsg]      = useState('')

  useEffect(() => { fetch() }, [])

  async function fetch() {
    const { data } = await api.get('/projects')
    setProjects(data)
  }

  function openNew() { setEditing(null); setForm(EMPTY); setPreview(null); setModal(true); setMsg('') }

  function openEdit(p) {
    setEditing(p)
    setForm({
      title:p.title, short_desc:p.short_desc||'', description:p.description||'',
      link:p.link||'', tags:(p.tags||[]).join(', '), date_project:p.date_project||'',
      company:p.company||'', start_date:p.start_date?.substring(0,10)||'', image:null
    })
    setPreview(p.image_url||null); setModal(true); setMsg('')
  }

  function handleImg(e) { const f=e.target.files[0]; if(!f) return; setForm(p=>({...p,image:f})); setPreview(URL.createObjectURL(f)) }

  async function save(e) {
    e.preventDefault(); setSaving(true); setMsg('')
    const fd = new FormData()
    Object.entries(form).forEach(([k,v]) => {
      if (k==='image') { if(v) fd.append('image',v) }
      else if (k==='tags') fd.append('tags', JSON.stringify(v.split(',').map(t=>t.trim()).filter(Boolean)))
      else fd.append(k, v)
    })
    try {
      if (editing) await api.put(`/projects/${editing.id}`, fd, { headers:{'Content-Type':'multipart/form-data'} })
      else         await api.post('/projects', fd,           { headers:{'Content-Type':'multipart/form-data'} })
      setMsg('✅ Saved!')
      fetch()
      setTimeout(() => { setModal(false); setMsg('') }, 700)
    } catch (err) { setMsg('❌ ' + (err.response?.data?.error||'Error')) }
    finally { setSaving(false) }
  }

  async function del(id, title) {
    if (!confirm(`Delete project "${title}"?`)) return
    await api.delete(`/projects/${id}`)
    fetch()
  }

  return (
    <AdminLayout title="🌿 My Projects">
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-500 text-sm">{projects.length} project(s)</p>
        <button onClick={openNew} className="btn-primary">➕ Add New Project</button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {projects.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-3">🌾</p>
            <p>No projects yet. Click "Add New Project" to start.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">Image</th>
                <th className="px-4 py-3 text-left">Title</th>
                <th className="px-4 py-3 text-left">Company</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">❤️</th>
                <th className="px-4 py-3 text-left">💬</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {projects.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <img src={p.image_url||`https://ui-avatars.com/api/?name=${encodeURIComponent(p.title)}&background=4BBAB5&color=fff`}
                      alt={p.title} className="w-14 h-10 object-cover rounded-lg"/>
                  </td>
                  <td className="px-4 py-3 font-medium">{p.title}</td>
                  <td className="px-4 py-3 text-gray-500">{p.company||'—'}</td>
                  <td className="px-4 py-3 text-gray-500">{p.date_project||'—'}</td>
                  <td className="px-4 py-3 text-red-400">{p.likes_count}</td>
                  <td className="px-4 py-3 text-gray-400">{p.comments_count}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={()=>openEdit(p)} className="bg-teal-50 text-brand-teal px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-teal-100">✏️ Edit</button>
                      <button onClick={()=>del(p.id,p.title)} className="bg-red-50 text-red-500 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-100">🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl p-8 mt-4 mb-4 shadow-2xl">
            <h2 className="text-xl font-black mb-5">{editing ? '✏️ Edit Project' : '➕ New Project'}</h2>
            {msg && <div className={`p-3 rounded-xl text-sm mb-4 ${msg.startsWith('✅')?'bg-teal-50 text-brand-teal':'bg-red-50 text-red-600'}`}>{msg}</div>}
            <form onSubmit={save} className="space-y-4">
              {/* Image */}
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center">
                {preview && <img src={preview} alt="" className="h-40 mx-auto object-cover rounded-lg mb-2"/>}
                <p className="text-gray-400 text-xs mb-2">Upload from your PC or phone</p>
                <input type="file" accept="image/*" className="hidden" id="pImg" onChange={handleImg}/>
                <label htmlFor="pImg" className="btn-secondary text-xs cursor-pointer">
                  📷 {preview ? 'Change Photo' : 'Upload Photo'}
                </label>
              </div>
              <div>
                <label className="label">Project Title *</label>
                <input className="input" required value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))}/>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Company Name</label>
                  <input className="input" placeholder="Lotus Landscape" value={form.company} onChange={e=>setForm(p=>({...p,company:e.target.value}))}/>
                </div>
                <div>
                  <label className="label">Start Date (for experience calc)</label>
                  <input className="input" type="date" value={form.start_date} onChange={e=>setForm(p=>({...p,start_date:e.target.value}))}/>
                </div>
              </div>
              <div>
                <label className="label">Short Description</label>
                <input className="input" value={form.short_desc} onChange={e=>setForm(p=>({...p,short_desc:e.target.value}))}/>
              </div>
              <div>
                <label className="label">Full Description</label>
                <textarea className="input h-28 resize-none" value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))}/>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Display Date</label>
                  <input className="input" placeholder="March 2025" value={form.date_project} onChange={e=>setForm(p=>({...p,date_project:e.target.value}))}/>
                </div>
                <div>
                  <label className="label">Project Link</label>
                  <input className="input" placeholder="https://…" value={form.link} onChange={e=>setForm(p=>({...p,link:e.target.value}))}/>
                </div>
              </div>
              <div>
                <label className="label">Tags (comma-separated)</label>
                <input className="input" placeholder="Drip Irrigation, AutoCAD" value={form.tags} onChange={e=>setForm(p=>({...p,tags:e.target.value}))}/>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving?'Saving…':editing?'💾 Update':'✅ Publish'}</button>
                <button type="button" onClick={()=>setModal(false)} className="btn-secondary px-6">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
