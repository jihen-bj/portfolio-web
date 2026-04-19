import { useEffect, useState, useRef } from 'react'
import AdminLayout from './AdminLayout'
import api from '../../hooks/api'
import { useAdminSocket } from '../../hooks/useSocket'

export default function AdminMessages() {
  const [convs,    setConvs]    = useState([])
  const [active,   setActive]   = useState(null)
  const [messages, setMessages] = useState([])
  const [reply,    setReply]    = useState('')
  const [sending,  setSending]  = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => { fetchConvs() }, [])

  useAdminSocket((notif) => {
    if (notif.type === 'new_message') fetchConvs()
  })

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function fetchConvs() {
    const { data } = await api.get('/messages')
    setConvs(data)
  }

  async function openConv(conv) {
    setActive(conv)
    const { data } = await api.get(`/messages/${conv.id}`)
    setMessages(data.messages)
  }

  async function sendReply(e) {
    e.preventDefault()
    if (!reply.trim() || !active) return
    setSending(true)
    try {
      const { data } = await api.post(`/messages/${active.id}/reply`, { content: reply })
      setMessages(m => [...m, data])
      setReply('')
    } catch {} finally { setSending(false) }
  }

  async function action(type) {
    if (!active) return
    if (!confirm(`${type === 'delete' ? 'Delete' : type === 'block' ? 'Block' : 'Report'} this conversation?`)) return
    if (type === 'delete') await api.delete(`/messages/${active.id}`)
    else if (type === 'block')  await api.put(`/messages/${active.id}/block`)
    else if (type === 'report') await api.put(`/messages/${active.id}/report`)
    setActive(null); setMessages([])
    fetchConvs()
  }

  const statusColor = { open:'bg-green-100 text-green-700', blocked:'bg-red-100 text-red-600', reported:'bg-yellow-100 text-yellow-700' }

  return (
    <AdminLayout title="💬 Messages">
      <div className="flex gap-6 h-[calc(100vh-160px)]">
        {/* Conversation list */}
        <div className="w-72 bg-white rounded-2xl shadow-sm overflow-y-auto flex-shrink-0">
          <div className="p-4 border-b font-semibold text-sm text-gray-600">
            {convs.length} conversation(s)
          </div>
          {convs.length === 0 ? (
            <p className="text-center text-gray-400 py-10 text-sm">No messages yet</p>
          ) : convs.map(c => (
            <button key={c.id} onClick={() => openConv(c)}
              className={`w-full text-left p-4 border-b hover:bg-gray-50 transition-colors
                ${active?.id === c.id ? 'bg-teal-50 border-l-4 border-l-brand-teal' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="w-9 h-9 rounded-full bg-brand-teal text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {c.visitor_name[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{c.visitor_name}</p>
                  <p className="text-xs text-gray-400 truncate">{c.visitor_email}</p>
                  <p className="text-xs text-gray-500 mt-1 truncate">{c.last_message}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-2">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[c.status] || 'bg-gray-100 text-gray-500'}`}>
                  {c.status}
                </span>
                {c.is_reported && <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-600">reported</span>}
              </div>
            </button>
          ))}
        </div>

        {/* Chat window */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm flex flex-col overflow-hidden">
          {!active ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <p className="text-5xl mb-3">💬</p>
                <p>Select a conversation to view messages</p>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="px-6 py-4 border-b flex items-center justify-between">
                <div>
                  <p className="font-bold text-brand-dark">{active.visitor_name}</p>
                  <p className="text-sm text-gray-400">{active.visitor_email}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => action('block')}
                    className="text-xs bg-yellow-50 text-yellow-700 px-3 py-1.5 rounded-lg hover:bg-yellow-100 font-medium">
                    🚫 Block
                  </button>
                  <button onClick={() => action('report')}
                    className="text-xs bg-orange-50 text-orange-600 px-3 py-1.5 rounded-lg hover:bg-orange-100 font-medium">
                    ⚠️ Report
                  </button>
                  <button onClick={() => action('delete')}
                    className="text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-100 font-medium">
                    🗑 Delete
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
                {messages.map((m, i) => (
                  <div key={i}
                    className={`flex gap-3 ${m.sender === 'admin' ? 'justify-end' : ''}`}>
                    {m.sender === 'visitor' && (
                      <div className="w-8 h-8 rounded-full bg-gray-300 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {active.visitor_name[0]?.toUpperCase()}
                      </div>
                    )}
                    <div>
                      {m.sender === 'admin'
                        ? <div className="bubble-me">{m.content}</div>
                        : <div className="bubble-them">{m.content}</div>
                      }
                      <p className={`text-xs text-gray-400 mt-1 ${m.sender === 'admin' ? 'text-right' : 'ml-1'}`}>
                        {new Date(m.created_at).toLocaleString([], {hour:'2-digit', minute:'2-digit', day:'numeric', month:'short'})}
                      </p>
                    </div>
                    {m.sender === 'admin' && (
                      <div className="w-8 h-8 rounded-full bg-brand-teal text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                        MG
                      </div>
                    )}
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              {/* Reply */}
              {active.status !== 'blocked' && (
                <form onSubmit={sendReply} className="p-4 border-t flex gap-3">
                  <input
                    className="input flex-1"
                    placeholder="Type your reply…"
                    value={reply}
                    onChange={e => setReply(e.target.value)}
                  />
                  <button type="submit" className="btn-primary px-5" disabled={sending || !reply.trim()}>
                    {sending ? '…' : '➤ Send'}
                  </button>
                </form>
              )}
              {active.status === 'blocked' && (
                <div className="p-4 border-t text-center text-sm text-red-500 bg-red-50">
                  🚫 This conversation is blocked
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
