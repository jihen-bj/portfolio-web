import { useEffect, useState } from 'react' // AJOUTÉ
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import NotificationBell from '../../components/NotificationBell'
import api from '../../hooks/api' // AJOUTÉ

const nav = [
  { to:'/admin',         icon:'', label:'Dashboard' },
  { to:'/admin/home',     icon:'', label:'Edit Homepage' },
  { to:'/admin/projects', icon:'', label:'Projects' },
  { to:'/admin/skills',   icon:'', label:'Skills' },
  { to:'/admin/messages', icon:'', label:'Messages' },
  { to:'/admin/cv',       icon:'', label:'CV & Certifications' },
  { to:'/admin/admins',   icon:'', label:'Admin Accounts' },
]

export default function AdminLayout({ children, title }) {
  const { logout, admin } = useAuth()
  const { pathname }      = useLocation()
  const navigate          = useNavigate()
  
  // NOUVEAU : État pour stocker la photo de profil
  const [profilePic, setProfilePic] = useState(null)

  // NOUVEAU : Récupérer la photo au chargement du Layout
  useEffect(() => {
    api.get('/settings')
      .then(r => {
        if (r.data && r.data.profile_image) {
          setProfilePic(r.data.profile_image)
        }
      })
      .catch(() => { /* On ignore l'erreur pour garder le cercle MG par défaut */ })
  }, [])

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-brand-dark text-white flex flex-col flex-shrink-0 min-h-screen">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            {/* MODIFIÉ : Affichage dynamique de l'image ou MG */}
            <div className="w-10 h-10 rounded-full bg-brand-teal flex items-center justify-center font-black text-sm overflow-hidden border border-white/20">
              {profilePic ? (
                <img 
                  src={`http://localhost:5000${profilePic}`} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                "MG"
              )}
            </div>
            <div>
              <p className="font-bold text-sm leading-none">{admin?.name || 'Mohamed Gemaay'}</p>
              <p className="text-xs opacity-50 mt-0.5">Admin Panel</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map(n => (
            <Link key={n.to} to={n.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors
                ${pathname === n.to ? 'bg-brand-teal text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}>
              <span>{n.icon}</span>{n.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10 space-y-2">
          <Link to="/" target="_blank" className="flex items-center gap-2 text-xs text-white/50 hover:text-white">
             View Live Site
          </Link>
          <button onClick={() => { logout(); navigate('/admin/login') }}
            className="flex items-center gap-2 text-xs text-red-400 hover:text-red-300 w-full text-left">
             Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b px-8 py-4 flex items-center justify-between flex-shrink-0">
          <h1 className="text-xl font-black text-brand-dark">{title}</h1>
          <div className="flex items-center gap-4">
            <NotificationBell />
            <span className="text-sm text-gray-500 hidden md:block">{admin?.email}</span>
            {/* OPTIONNEL : Petite photo de rappel dans le header */}
            <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden border border-gray-100">
               {profilePic ? (
                <img src={`http://localhost:5000${profilePic}`} className="w-full h-full object-cover" />
               ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] font-bold">MG</div>
               )}
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-8">{children}</div>
      </main>
    </div>
  )
}