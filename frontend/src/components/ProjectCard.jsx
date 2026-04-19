import { Link } from 'react-router-dom'
import { useState } from 'react'
import api from '../hooks/api'

export default function ProjectCard({ project, onLiked }) {
  const [liked, setLiked]   = useState(false)
  const [likes, setLikes]   = useState(parseInt(project.likes_count) || 0)
  const [loading, setLoading] = useState(false)

  async function handleLike(e) {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    try {
      const { data } = await api.post(`/projects/${project.id}/like`)
      if (data.liked) { setLiked(true);  setLikes(l => l + 1) }
      else            { setLiked(false); setLikes(l => Math.max(0, l - 1)) }
      onLiked && onLiked()
    } catch {}
    setLoading(false)
  }

  const imgSrc = project.image_url
    ? project.image_url
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(project.title)}&background=4BBAB5&color=fff&size=400`

  return (
    <div className="card fade-in flex flex-col">
      <Link to={`/projects/${project.id}`}>
        <img src={imgSrc} alt={project.title}
          className="w-full h-48 object-cover" />
      </Link>
      <div className="p-5 flex flex-col flex-1">
        <div className="flex flex-wrap gap-1 mb-2">
          {(project.tags || []).slice(0,3).map(t => (
            <span key={t} className="tag">{t}</span>
          ))}
        </div>
        <Link to={`/projects/${project.id}`}>
          <h3 className="font-bold text-brand-dark text-lg mb-1 hover:text-brand-teal transition-colors">
            {project.title}
          </h3>
        </Link>
        <p className="text-gray-500 text-sm mb-4 flex-1 line-clamp-2">
          {project.short_desc}
        </p>
        <div className="flex items-center justify-between text-sm text-gray-400 border-t pt-3">
          <span>📅 {project.date_project || 'N/A'}</span>
          <div className="flex items-center gap-3">
            <button onClick={handleLike}
              className={`flex items-center gap-1 transition-colors
                ${liked ? 'text-red-500' : 'hover:text-red-400'}`}>
              {liked ? '❤️' : '🤍'} {likes}
            </button>
            <span className="flex items-center gap-1">
              💬 {parseInt(project.comments_count) || 0}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
