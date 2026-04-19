import { useEffect, useState, useRef } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import api from '../../hooks/api'
import { useVisitorSocket } from '../../hooks/useSocket'

const STORAGE_KEY = 'visitor_conv'

export default function Contact() {
  const [step, setStep]           = useState('form') // form | chat
  const [convId, setConvId]       = useState(null)
  const [visitorInfo, setVisitorInfo] = useState({ name:'', email:'' })
  const [messages, setMessages]   = useState([])
  const [text, setText]           = useState('')
  const [sending, setSending]     = useState(false)
  const bottomRef = useRef(null)

  // Restore session
  useEffect(() => {
    api.post('/notifications/visit', { page: 'Contact' }).catch(() => {})
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const { convId, name, email } = JSON.parse(saved)
      setConvId(convId)
      setVisitorInfo({ name, email })
      setStep('chat')
      loadMessages(email)
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Real-time reply from admin
  useVisitorSocket(convId, (msg) => {
    setMessages(m => [...m, msg])
  })

  async function loadMessages(email) {
    try {
      const { data } = await api.get(`/messages/visitor/${email}`)
      setMessages(data.messages || [])
      if (data.conversation_id) setConvId(data.conversation_id)
    } catch {}
  }

  async function startChat(e) {
    e.preventDefault()
    if (!visitorInfo.name || !visitorInfo.email || !text) return
    setSending(true)
    try {
      const { data } = await api.post('/messages', {
        visitor_name: visitorInfo.name,
        visitor_email: visitorInfo.email,
        content: text,
      })
      const cid = data.conversation_id
      setConvId(cid)
      setMessages([data.message])
      setText('')
      setStep('chat')
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        convId: cid, name: visitorInfo.name, email: visitorInfo.email
      }))
    } catch (err) {
      alert('Error sending message. Please try again.')
    } finally { setSending(false) }
  }

  async function sendMore(e) {
    e.preventDefault()
    if (!text.trim() || !convId) return
    setSending(true)
    try {
      const { data } = await api.post('/messages', {
        visitor_name: visitorInfo.name,
        visitor_email: visitorInfo.email,
        content: text,
      })
      setMessages(m => [...m, data.message])
      setText('')
    } catch {} finally { setSending(false) }
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_KEY)
    setStep('form')
    setConvId(null)
    setMessages([])
    setText('')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="flex-1 flex items-start justify-center px-4 py-12 bg-gradient-to-br from-gray-50 to-teal-50">
        <div className="w-full max-w-xl">

          {step === 'form' ? (
            /* ── Initial contact form ── */
            <div className="card p-8 fade-in">
              <h1 className="text-2xl font-black text-brand-dark mb-1">Send a Message 💬</h1>
              <p className="text-gray-500 text-sm mb-6">
                I'll reply personally as soon as possible.
              </p>
              <form onSubmit={startChat} className="space-y-4">
                <div>
                  <label className="label">Your Name *</label>
                  <input className="input" placeholder="Ahmed Ali" required
                    value={visitorInfo.name}
                    onChange={e => setVisitorInfo({...visitorInfo, name: e.target.value})} />
                </div>
                <div>
                  <label className="label">Your Email *</label>
                  <input className="input" type="email" placeholder="ahmed@example.com" required
                    value={visitorInfo.email}
                    onChange={e => setVisitorInfo({...visitorInfo, email: e.target.value})} />
                </div>
                <div>
                  <label className="label">Message *</label>
                  <textarea className="input h-32 resize-none" placeholder="Hi Mohamed, I need a landscape design for…" required
                    value={text} onChange={e => setText(e.target.value)} />
                </div>
                <button type="submit" className="btn-primary w-full" disabled={sending}>
                  {sending ? 'Sending…' : 'Send Message ✉'}
                </button>
              </form>
            </div>
          ) : (
            /* ── Chat view ── */
            <div className="card flex flex-col h-[600px] fade-in">
              {/* Header */}
              <div className="flex items-center gap-3 p-4 border-b bg-brand-teal text-white rounded-t-2xl">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-black">
                  MG
                </div>
                <div>
                  <p className="font-bold text-sm">Mohamed Gemaay</p>
                  <p className="text-xs opacity-80">● Agricultural Landscape Engineer</p>
                </div>
                <button onClick={clearSession}
                  className="ml-auto text-xs opacity-70 hover:opacity-100 underline">
                  New chat
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                {/* Welcome */}
                <div className="flex gap-2">
                  <div className="w-7 h-7 rounded-full bg-brand-teal text-white text-xs font-bold flex items-center justify-center flex-shrink-0">MG</div>
                  <div>
                    <div className="bubble-them">
                      Hello! Thanks for reaching out 🌿 I'll reply to your messages as soon as I can.
                    </div>
                    <p className="text-xs text-gray-400 mt-1 ml-1">Mohamed</p>
                  </div>
                </div>

                {messages.map((m, i) => (
                  <div key={i}
                    className={`flex gap-2 ${m.sender === 'visitor' ? 'justify-end' : ''}`}>
                    {m.sender === 'admin' && (
                      <div className="w-7 h-7 rounded-full bg-brand-teal text-white text-xs font-bold flex items-center justify-center flex-shrink-0">MG</div>
                    )}
                    <div>
                      {m.sender === 'visitor'
                        ? <div className="bubble-me">{m.content}</div>
                        : <div className="bubble-them">{m.content}</div>
                      }
                      <p className={`text-xs text-gray-400 mt-1 ${m.sender === 'visitor' ? 'text-right' : 'ml-1'}`}>
                        {new Date(m.created_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <form onSubmit={sendMore} className="p-3 border-t flex gap-2">
                <input
                  className="input flex-1"
                  placeholder="Type a message…"
                  value={text}
                  onChange={e => setText(e.target.value)}
                />
                <button type="submit" disabled={sending || !text.trim()}
                  className="btn-primary px-4 py-2 text-sm">
                  ➤
                </button>
              </form>
            </div>
          )}

          {/* Contact info */}
          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            {[
              { icon:'📞', label:'+20 127 131 748', href:'tel:+201271317480' },
              { icon:'✉',  label:'Email',           href:'mailto:gemaaymohamed@gmail.com' },
              { icon:'💼', label:'LinkedIn',         href:'https://www.linkedin.com/in/mohamed-gemaay-00a8b3400/' },
            ].map(c => (
              <a key={c.label} href={c.href} target="_blank" rel="noreferrer"
                className="bg-white rounded-xl p-3 shadow-sm hover:shadow-md transition-shadow text-center">
                <span className="text-2xl block">{c.icon}</span>
                <span className="text-xs text-gray-500 mt-1 block">{c.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
