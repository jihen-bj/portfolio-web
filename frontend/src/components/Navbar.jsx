import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react' // MODIFIÉ : Ajout de useEffect
import api from '../hooks/api' // MODIFIÉ : Import de l'API

export default function Navbar() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  
  // NOUVEAU : État pour stocker la photo de profil
  const [settings, setSettings] = useState({})

  // NOUVEAU : Récupérer la photo au chargement
  useEffect(() => {
    api.get('/settings')
      .then(res => setSettings(res.data))
      .catch(err => console.error("Erreur chargement navbar:", err))
  }, [])

  const links = [
    { to:'/',         label:'Home' },
    { to:'/projects', label:'Projects' },
    { to:'/cv',       label:'CV & Certifications' },
    { to:'/contact',  label:'Contact' },
  ]

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          {/* MODIFIÉ : Affichage de la photo ou du point jaune */}
          <div className="w-9 h-9 rounded-full overflow-hidden border border-gray-100 flex-shrink-0 flex items-center justify-center bg-brand-yellow/10">
            {settings.profile_image ? (
              <img 
                src={`http://localhost:5000${settings.profile_image}`} 
                alt="Logo" 
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="w-3 h-3 rounded-full bg-brand-yellow inline-block"/>
            )}
          </div>
          
          <div>
            <span className="font-bold text-brand-dark text-lg block leading-none">Mohamed Gemaay</span>
            <span className="text-[10px] text-gray-400 hidden sm:block mt-1 uppercase tracking-wider font-medium">
              Landscape Engineer
            </span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {links.map(l => (
            <Link key={l.to} to={l.to}
              className={`text-sm font-medium transition-colors duration-200 ${pathname===l.to ? 'text-brand-teal' : 'text-gray-600 hover:text-brand-teal'}`}>
              {l.label}
            </Link>
          ))}
          <Link to="/contact" className="btn-primary text-sm py-2 px-4 rounded-lg bg-brand-teal text-white hover:bg-teal-700 transition-all">
            Hire Me
          </Link>
        </div>

        <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
          <div className={`w-5 h-0.5 bg-gray-700 mb-1 transition-all ${open?'rotate-45 translate-y-1.5':''}`}/>
          <div className={`w-5 h-0.5 bg-gray-700 mb-1 ${open?'opacity-0':''}`}/>
          <div className={`w-5 h-0.5 bg-gray-700 ${open?'-rotate-45 -translate-y-1.5':''}`}/>
        </button>
      </div>

      {/* Menu Mobile */}
      {open && (
        <div className="md:hidden bg-white border-t px-6 py-4 flex flex-col gap-4 shadow-inner">
          {links.map(l => (
            <Link key={l.to} to={l.to} className={`text-sm font-medium ${pathname===l.to ? 'text-brand-teal' : 'text-gray-700'}`} onClick={()=>setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <Link to="/contact" className="text-sm font-bold text-brand-teal" onClick={()=>setOpen(false)}>
            Hire Me →
          </Link>
        </div>
      )}
    </nav>
  )
}