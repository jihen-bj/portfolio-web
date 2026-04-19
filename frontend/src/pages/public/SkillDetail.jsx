import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import api from '../../hooks/api'

export default function SkillDetail() {
  const { id } = useParams()
  const [skill, setSkill] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/skills/${id}`)
      .then(r => setSkill(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-brand-teal border-t-transparent rounded-full animate-spin"/>
    </div>
  )
  if (!skill) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-400">Skill not found</p>
    </div>
  )

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero band */}
      <div className="py-14 px-6 text-white text-center" style={{ background: skill.color || '#4BBAB5' }}>
        <span className="text-6xl block mb-3">{skill.icon}</span>
        <h1 className="text-4xl font-black mb-2">{skill.title}</h1>
        <Link to="/" className="text-white/70 text-sm hover:text-white">← Back to Portfolio</Link>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-12 w-full flex-1">
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">
          {/* Last updated */}
          <div className="flex items-center justify-between mb-6">
            <span className="tag">Skill Details</span>
            <span className="text-xs text-gray-400">
              Last updated: {new Date(skill.updated_at).toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' })}
            </span>
          </div>

          {/* Description */}
          <h2 className="font-bold text-lg text-brand-dark mb-3">About this skill</h2>
          <p className="text-gray-600 leading-relaxed whitespace-pre-line mb-6">
            {skill.description || 'No description added yet.'}
          </p>

          {/* Image */}
          {skill.image_url && (
            <div className="mb-6">
              <h2 className="font-bold text-brand-dark mb-3">📸 Reference Image</h2>
              <img src={skill.image_url} alt={skill.title}
                className="rounded-2xl max-h-80 w-full object-cover shadow-md" />
            </div>
          )}

          {/* File download */}
          {skill.file_url && (
            <div className="bg-teal-50 rounded-xl p-4 flex items-center gap-4">
              <span className="text-3xl">📎</span>
              <div>
                <p className="font-semibold text-sm text-brand-dark">Attached Document</p>
                <a href={skill.file_url} target="_blank" rel="noreferrer"
                  className="text-brand-teal text-sm hover:underline font-medium">
                  Download File →
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Progress timeline note */}
        <div className="bg-gray-50 rounded-2xl p-6 border border-dashed border-gray-200 text-center text-gray-400 text-sm">
          <p className="text-2xl mb-2">📈</p>
          <p>This skill profile is continuously updated by Mohamed Gemaay.</p>
          <p className="text-xs mt-1">Last modification: {new Date(skill.updated_at).toLocaleString('en-GB')}</p>
        </div>

        <div className="mt-8 text-center">
          <Link to="/" className="btn-secondary">← Back to Portfolio</Link>
        </div>
      </div>
      <Footer />
    </div>
  )
}
