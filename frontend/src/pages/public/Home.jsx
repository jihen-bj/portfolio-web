import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import api from '../../hooks/api'

function calcYears(isoDate) {
  if (!isoDate) return '1+'
  const start = new Date(isoDate)
  const now   = new Date()
  const diff  = (now - start) / (1000 * 60 * 60 * 24 * 365.25)
  return diff < 1 ? '<1' : Math.floor(diff) + '+'
}

export default function Home() {
  const [settings, setSettings] = useState({
    hero_title: "Hi, I'm Mohamed",
    hero_subtitle: 'Agricultural Landscape Engineer',
    hero_bio: '',
    profile_image: null // Ajouté pour gérer l'image
  })
  const [stats, setStats] = useState({ total_projects: 0, total_companies: 0, first_start_date: null })
  const [skills, setSkills] = useState([])

  useEffect(() => {
    api.post('/notifications/visit', { page: 'Home' }).catch(() => {})
    api.get('/settings').then(r => setSettings(r.data)).catch(() => {})
    api.get('/projects/stats').then(r => setStats(r.data)).catch(() => {})
    api.get('/skills').then(r => setSkills(r.data.slice(0,6))).catch(() => {})
  }, [])

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero */}
      <section className="flex-1 flex items-center bg-gradient-to-br from-gray-50 to-teal-50">
        <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-12 items-center w-full">
          <div className="flex justify-center">
            {/* MODIFIÉ : Le cercle affiche maintenant l'image ou "MG" */}
            <div className="w-60 h-60 rounded-full overflow-hidden ring-4 ring-brand-teal ring-offset-4 shadow-2xl bg-teal-100 flex items-center justify-center relative">
              {settings.profile_image ? (
                <img 
                  src={`http://localhost:5000${settings.profile_image}`} 
                  alt="Mohamed Gemaay" 
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                />
              ) : (
                <span className="text-6xl font-black text-brand-teal select-none">MG</span>
              )}
            </div>
          </div>
          <div className="fade-in">
            <p className="text-brand-teal font-semibold mb-2 text-sm tracking-widest uppercase">
              {settings.hero_subtitle}
            </p>
            <h1 className="text-5xl md:text-6xl font-black text-brand-dark mb-4 leading-tight">
              {settings.hero_title?.replace("I'm Mohamed", "I'm\n").split('\n').map((t,i) =>
                i === 1
                  ? <span key={i} className="text-brand-teal block">Mohamed</span>
                  : <span key={i}>{t}</span>
              )}
            </h1>
            <p className="text-gray-500 mb-8 leading-relaxed text-sm">
              {settings.hero_bio}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/projects" className="btn-primary">View My Projects</Link>
              <Link to="/cv"       className="btn-secondary">CV & Certifications</Link>
              <Link to="/contact"  className="btn-yellow">Contact Me</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Auto-calculated stats */}
      <section className="bg-white py-10 border-y">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6 text-center px-6">
          <div>
            <p className="text-3xl font-black text-brand-teal">{calcYears(stats.first_start_date)}</p>
            <p className="text-sm text-gray-500 mt-1">Year{calcYears(stats.first_start_date) !== '1' ? 's' : ''} Experience</p>
          </div>
          <div>
            <p className="text-3xl font-black text-brand-teal">{stats.total_projects || 0}+</p>
            <p className="text-sm text-gray-500 mt-1">Projects Completed</p>
          </div>
          <div>
            <p className="text-3xl font-black text-brand-teal">{stats.total_companies || 0}</p>
            <p className="text-sm text-gray-500 mt-1">{stats.total_companies === 1 ? 'Company' : 'Companies'}</p>
          </div>
        </div>
      </section>

      {/* Skills from DB */}
      {skills.length > 0 && (
        <section className="py-16 max-w-6xl mx-auto px-6 w-full">
          <h2 className="section-title text-center mb-10">Key Skills</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {skills.map(s => (
              <Link key={s.id} to={`/skills/${s.id}`}
                className="card p-5 hover:border-brand-teal border-2 border-transparent transition-all group">
                <span className="text-3xl">{s.icon}</span>
                <h3 className="font-bold mt-2 mb-1 group-hover:text-brand-teal transition-colors">{s.title}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{s.description}</p>
                <p className="text-xs text-brand-teal mt-2 font-medium">Learn more →</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-brand-teal text-white py-16">
        <div className="max-w-2xl mx-auto text-center px-6">
          <h2 className="text-3xl font-black mb-4">Have a project in mind?</h2>
          <p className="opacity-90 mb-8">Let's create sustainable and beautiful landscapes together.</p>
          <Link to="/contact" className="bg-white text-brand-teal font-bold px-8 py-3 rounded-full hover:opacity-90 transition">
            Get in Touch
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  )
}