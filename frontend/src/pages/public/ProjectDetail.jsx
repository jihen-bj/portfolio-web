import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import api from '../../hooks/api'

export default function ProjectDetail() {
  const { id } = useParams()
  const [project,  setProject]  = useState(null)
  const [comments, setComments] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [liked,    setLiked]    = useState(false)
  const [likes,    setLikes]    = useState(0)
  const [form, setForm] = useState({ author_name:'', author_email:'', content:'' })
  const [sending, setSending] = useState(false)
  const [sent,    setSent]    = useState(false)

  useEffect(() => {
    fetchAll()
    api.post('/notifications/visit', { page: `Project #${id}` }).catch(() => {})
  }, [id])

  async function fetchAll() {
    try {
      const [{ data: p }, { data: c }] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/projects/${id}/comments`),
      ])
      setProject(p)
      setLikes(parseInt(p.likes_count) || 0)
      setComments(c)
    } catch {} finally { setLoading(false) }
  }

  async function handleLike() {
    try {
      const { data } = await api.post(`/projects/${id}/like`)
      if (data.liked) { setLiked(true);  setLikes(l => l + 1) }
      else            { setLiked(false); setLikes(l => Math.max(0, l - 1)) }
    } catch {}
  }

  async function submitComment(e) {
    e.preventDefault()
    if (!form.author_name || !form.content) return
    setSending(true)
    try {
      const { data } = await api.post(`/projects/${id}/comments`, form)
      setComments(c => [...c, data])
      setForm({ author_name:'', author_email:'', content:'' })
      setSent(true)
      setTimeout(() => setSent(false), 3000)
    } catch {} finally { setSending(false) }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-brand-teal border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!project) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Project not found</p>
    </div>
  )

  const imgSrc = project.image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(project.title)}&background=4BBAB5&color=fff&size=800`

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero */}
      <div className="relative h-72 md:h-96 overflow-hidden">
        <img src={imgSrc} alt={project.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-wrap gap-2 mb-2">
              {(project.tags || []).map(t => (
                <span key={t} className="bg-white/20 backdrop-blur text-white text-xs px-3 py-1 rounded-full">{t}</span>
              ))}
            </div>
            <h1 className="text-3xl md:text-4xl font-black">{project.title}</h1>
            <p className="opacity-80 mt-1 text-sm">📅 {project.date_project}</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12 w-full flex-1">
        {/* Actions */}
        <div className="flex items-center gap-4 mb-8 p-4 bg-white rounded-2xl shadow-sm">
          <button onClick={handleLike}
            className={`flex items-center gap-2 font-semibold transition-colors text-sm
              ${liked ? 'text-red-500' : 'text-gray-400 hover:text-red-400'}`}>
            {liked ? '❤️' : '🤍'} <span>{likes} Likes</span>
          </button>
          <span className="text-gray-300">|</span>
          <span className="text-gray-400 text-sm">💬 {comments.length} Comments</span>
          {project.link && (
            <>
              <span className="text-gray-300">|</span>
              <a href={project.link} target="_blank" rel="noreferrer"
                className="text-brand-teal text-sm font-medium hover:underline">
                🔗 View Project
              </a>
            </>
          )}
          <span className="ml-auto">
            <Link to="/projects" className="text-sm text-gray-400 hover:text-brand-teal">← All Projects</Link>
          </span>
        </div>

        {/* Description */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <h2 className="text-xl font-bold mb-4 text-brand-dark">Project Description</h2>
          <p className="text-gray-600 leading-relaxed whitespace-pre-line">{project.description}</p>
        </div>

        {/* Comments */}
        <div className="bg-white rounded-2xl shadow-sm p-8">
          <h2 className="text-xl font-bold mb-6 text-brand-dark">
            Comments ({comments.length})
          </h2>

          {/* Existing comments */}
          <div className="space-y-4 mb-8">
            {comments.length === 0 ? (
              <p className="text-gray-400 text-sm">Be the first to comment!</p>
            ) : comments.map(c => (
              <div key={c.id} className="flex gap-3">
                <div className="w-9 h-9 rounded-full bg-brand-teal text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {c.author_name[0]?.toUpperCase()}
                </div>
                <div className="bg-gray-50 rounded-2xl rounded-tl-sm px-4 py-3 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">{c.author_name}</span>
                    <span className="text-xs text-gray-400">
                      {new Date(c.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{c.content}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Comment form */}
          <form onSubmit={submitComment} className="border-t pt-6">
            <h3 className="font-semibold mb-4 text-sm">Leave a Comment</h3>
            {sent && (
              <div className="bg-teal-50 text-brand-teal p-3 rounded-xl text-sm mb-4">
                ✅ Comment posted!
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="label">Name *</label>
                <input className="input" placeholder="Your name" required
                  value={form.author_name}
                  onChange={e => setForm({...form, author_name: e.target.value})} />
              </div>
              <div>
                <label className="label">Email (optional)</label>
                <input className="input" placeholder="your@email.com" type="email"
                  value={form.author_email}
                  onChange={e => setForm({...form, author_email: e.target.value})} />
              </div>
            </div>
            <div className="mb-4">
              <label className="label">Comment *</label>
              <textarea className="input h-28 resize-none" placeholder="Write your comment…" required
                value={form.content}
                onChange={e => setForm({...form, content: e.target.value})} />
            </div>
            <button type="submit" className="btn-primary" disabled={sending}>
              {sending ? 'Posting…' : 'Post Comment'}
            </button>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  )
}
