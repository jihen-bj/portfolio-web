import { useEffect, useState } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import api from '../../hooks/api'

function SectionTitle({ text }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="h-0.5 w-5 bg-brand-dark flex-shrink-0" />
      <h2 className="text-sm font-black text-brand-dark uppercase tracking-widest whitespace-nowrap">{text}</h2>
      <div className="h-0.5 flex-1 bg-brand-dark" />
    </div>
  )
}

function parseJ(str) {
  try { return JSON.parse(str) } catch { return str }
}

export default function CVPage() {
  const [sections, setSections] = useState({})
  const [certs,    setCerts]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    api.post('/notifications/visit', { page: 'CV' }).catch(() => {})
    Promise.all([api.get('/cv'), api.get('/cv/certificates')]).then(([cv, c]) => {
      const map = {}
      cv.data.forEach(s => { map[s.section] = s })
      setSections(map)
      setCerts(c.data)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-brand-teal border-t-transparent rounded-full animate-spin"/>
    </div>
  )

  const exp1   = parseJ(sections['experience_1']?.content || '{}')
  const exp2   = parseJ(sections['experience_2']?.content || '{}')
  const edu1   = parseJ(sections['education_1']?.content  || '{}')
  const edu2   = parseJ(sections['education_2']?.content  || '{}')
  const skills = parseJ(sections['skills']?.content       || '[]')
  const langs  = parseJ(sections['languages']?.content    || '[]')
  const sw     = parseJ(sections['software']?.content     || '[]')
  const ints   = parseJ(sections['interests']?.content    || '[]')

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      {/* Header */}
      <div className="bg-brand-dark text-white py-10 px-6">
        <div className="max-w-5xl mx-auto flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-brand-teal flex items-center justify-center text-2xl font-black flex-shrink-0">MG</div>
          <div>
            <h1 className="text-3xl font-black">Mohamed Gemaay</h1>
            <p className="opacity-75 mt-1 text-sm">Agricultural Engineer · Irrigation Systems & Landscape Design Specialist</p>
            <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-xs opacity-60">
              <span>📍 Smouha, Alexandria / Cairo, Egypt</span>
              <span>📞 +20 127 313 1748</span>
              <span>✉ gemaaymohamed@gmail.com</span>
            </div>
          </div>
        </div>
      </div>

      {/* CV Body */}
      <div className="max-w-5xl mx-auto px-4 py-10 w-full flex-1">
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="grid md:grid-cols-3">

            {/* ── Left: main content ── */}
            <div className="md:col-span-2 p-8 border-r border-gray-100">

              {/* Profile */}
              <div className="mb-8">
                <SectionTitle text="Profile" />
                <p className="text-sm text-gray-600 leading-relaxed">{sections['profile']?.content}</p>
              </div>

              {/* Experience */}
              <div className="mb-8">
                <SectionTitle text="Professional Experience" />
                {[exp1, exp2].filter(e => e.role).map((exp, i) => (
                  <div key={i} className="mb-6 pl-4 border-l-2 border-brand-teal">
                    <h3 className="font-bold text-brand-dark">{exp.role}</h3>
                    <p className="text-brand-teal text-sm font-semibold">{exp.company}{exp.city ? `, ${exp.city}` : ''}</p>
                    <p className="text-gray-400 text-xs mb-2">{exp.period}</p>
                    <ul className="space-y-1">
                      {(exp.bullets || []).map((b, j) => (
                        <li key={j} className="text-sm text-gray-600 flex gap-2">
                          <span className="text-brand-teal mt-0.5 flex-shrink-0">•</span>
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Key Skills (list) */}
              {skills.length > 0 && (
                <div className="mb-8">
                  <SectionTitle text="Key Skills" />
                  <div className="grid grid-cols-2 gap-2">
                    {skills.map((s,i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-teal flex-shrink-0" />
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── Right: sidebar ── */}
            <div className="p-8 bg-gray-50">

              {/* Contact */}
              <div className="mb-6">
                <SectionTitle text="Contact" />
                <div className="space-y-2 text-xs text-gray-600">
                  <p>✉ gemaaymohamed@gmail.com</p>
                  <p>📞 +20 127 313 1748</p>
                  <p>📍 Smouha, Alexandria</p>
                  <a href="https://www.linkedin.com/in/mohamed-gemaay-00a8b3400/"
                    target="_blank" rel="noreferrer"
                    className="text-brand-teal hover:underline block">in LinkedIn</a>
                </div>
              </div>

              {/* Education */}
              <div className="mb-6">
                <SectionTitle text="Education" />
                {[edu1, edu2].filter(e => e.degree).map((ed, i) => (
                  <div key={i} className="mb-4">
                    <p className="font-semibold text-xs text-brand-dark leading-snug">{ed.degree}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{ed.institution}</p>
                    {ed.detail && <p className="text-gray-400 text-xs">{ed.detail}</p>}
                  </div>
                ))}
              </div>

              {/* Software */}
              {sw.length > 0 && (
                <div className="mb-6">
                  <SectionTitle text="Software" />
                  <div className="flex flex-wrap gap-1.5">
                    {sw.map((s,i) => (
                      <span key={i} className="bg-white border text-gray-600 text-xs px-2 py-0.5 rounded-full">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Languages */}
              {langs.length > 0 && (
                <div className="mb-6">
                  <SectionTitle text="Languages" />
                  <ul className="space-y-1">
                    {langs.map((l,i) => (
                      <li key={i} className="text-xs text-gray-600 flex gap-2">
                        <span className="text-brand-teal">•</span>{l}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Interests */}
              {ints.length > 0 && (
                <div>
                  <SectionTitle text="Interests" />
                  <ul className="space-y-1">
                    {ints.map((it,i) => (
                      <li key={i} className="text-xs text-gray-600 flex gap-2">
                        <span className="text-brand-teal">•</span>{it}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Certifications ── */}
        <div className="mt-10 bg-white rounded-2xl shadow-sm p-8">
          <SectionTitle text="Certifications" />
          {certs.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No certificates added yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-5 mt-4">
              {certs.map(c => (
                <div key={c.id} className="flex gap-4 p-4 rounded-xl border hover:border-brand-teal transition-colors">
                  {c.image_url
                    ? <img src={c.image_url} alt={c.title}
                        className="w-20 h-20 object-cover rounded-lg cursor-pointer hover:opacity-80 flex-shrink-0"
                        onClick={() => setLightbox(c.image_url)} />
                    : <div className="w-20 h-20 bg-teal-50 rounded-lg flex items-center justify-center text-3xl flex-shrink-0">🏅</div>
                  }
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-brand-dark">{c.title}</p>
                    {c.issuer && <p className="text-brand-teal text-xs font-medium">{c.issuer}</p>}
                    {c.date_obtained && <p className="text-gray-400 text-xs">{c.date_obtained}</p>}
                    {c.description && <p className="text-gray-500 text-xs mt-1 leading-relaxed">{c.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="Certificate" className="max-h-screen max-w-full rounded-xl shadow-2xl" />
          <button className="absolute top-4 right-4 text-white text-2xl">✕</button>
        </div>
      )}

      <Footer />
    </div>
  )
}
