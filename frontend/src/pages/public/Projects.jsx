import { useEffect, useState } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import ProjectCard from '../../components/ProjectCard'
import api from '../../hooks/api'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')

  useEffect(() => {
    api.post('/notifications/visit', { page: 'Projects' }).catch(() => {})
    fetchProjects()
  }, [])

  async function fetchProjects() {
    try {
      const { data } = await api.get('/projects')
      setProjects(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const filtered = projects.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    (p.short_desc || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.tags || []).some(t => t.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Header */}
      <div className="bg-gradient-to-r from-brand-teal to-teal-600 text-white py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-black mb-2">My Projects 🌿</h1>
          <p className="opacity-90">Landscape & Irrigation portfolio — Cairo, Egypt</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12 w-full flex-1">
        {/* Search */}
        <div className="mb-8">
          <input
            type="text"
            placeholder="Search projects by title or tag…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input max-w-md"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-brand-teal border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-5xl mb-4">🌾</p>
            <p className="text-lg">No projects found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map(p => (
              <ProjectCard key={p.id} project={p} onLiked={fetchProjects} />
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
