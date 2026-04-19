import { useEffect, useState } from 'react'
import AdminLayout from './AdminLayout'
import api from '../../hooks/api'
import { useAdminSocket } from '../../hooks/useSocket'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const [stats,  setStats]  = useState({ projects:0, messages:0, unread:0 })
  const [notifs, setNotifs] = useState([])

  useEffect(() => { fetchAll() }, [])

  useAdminSocket(n => { setNotifs(p=>[{...n,created_at:new Date(),is_read:false},...p].slice(0,8)); fetchAll() })

  async function fetchAll() {
    try {
      const [p, m, n, u] = await Promise.all([
        api.get('/projects'), api.get('/messages'),
        api.get('/notifications'), api.get('/notifications/unread-count')
      ])
      setStats({ projects: p.data.length, messages: m.data.length, unread: u.data.count })
      setNotifs(n.data.slice(0,8))
    } catch {}
  }

  const cards = [
    { icon:'🌿', label:'Projects',        value:stats.projects, to:'/admin/projects', bg:'bg-teal-50 text-brand-teal' },
    { icon:'💬', label:'Conversations',   value:stats.messages, to:'/admin/messages', bg:'bg-yellow-50 text-yellow-600' },
    { icon:'🔔', label:'Unread',          value:stats.unread,   to:'/admin/messages', bg:'bg-red-50 text-red-500' },
  ]
  const icons = { new_visitor:'👁',new_message:'💬',new_comment:'💬',new_like:'❤️',project_added:'🌿',project_updated:'✏️' }

  return (
    <AdminLayout title="Dashboard">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {cards.map(c => (
          <Link key={c.label} to={c.to}
            className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl ${c.bg} flex items-center justify-center text-2xl`}>{c.icon}</div>
            <div>
              <p className="text-2xl font-black text-brand-dark">{c.value}</p>
              <p className="text-sm text-gray-500">{c.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
        <h2 className="font-bold mb-4 text-brand-dark">⚡ Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/admin/projects" className="btn-primary text-sm">➕ Add Project</Link>
          <Link to="/admin/skills"   className="btn-secondary text-sm">⚙️ Manage Skills</Link>
          <Link to="/admin/home"     className="btn-secondary text-sm">🏠 Edit Homepage</Link>
          <Link to="/admin/cv"       className="btn-secondary text-sm">📄 Update CV</Link>
          <Link to="/admin/messages" className="btn-secondary text-sm">💬 Messages</Link>
          <Link to="/admin/admins"   className="btn-secondary text-sm">👤 Admins</Link>
          <a href="/" target="_blank" className="btn-secondary text-sm">🌐 View Site</a>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="font-bold mb-4 text-brand-dark">🕐 Recent Activity</h2>
        {notifs.length === 0
          ? <p className="text-gray-400 text-sm text-center py-6">No activity yet</p>
          : <div className="space-y-2">
              {notifs.map((n,i) => (
                <div key={n.id||i}
                  className={`flex items-start gap-3 p-3 rounded-xl text-sm ${n.is_read?'bg-gray-50':'bg-teal-50'}`}>
                  <span className="text-lg">{icons[n.type]||'🔔'}</span>
                  <div className="flex-1">
                    <p className="font-semibold">{n.title}</p>
                    <p className="text-gray-500 text-xs">{n.body}</p>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">
                    {new Date(n.created_at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
                  </span>
                </div>
              ))}
            </div>
        }
      </div>
    </AdminLayout>
  )
}
