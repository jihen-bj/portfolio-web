import { useState, useEffect } from 'react'
import api from '../hooks/api'
import { useAdminSocket } from '../hooks/useSocket'

export default function NotificationBell() {
  const [count, setCount]  = useState(0)
  const [open, setOpen]    = useState(false)
  const [items, setItems]  = useState([])

  async function fetchCount() {
    try {
      const { data } = await api.get('/notifications/unread-count')
      setCount(data.count)
    } catch {}
  }

  async function fetchItems() {
    try {
      const { data } = await api.get('/notifications')
      setItems(data.slice(0, 10))
    } catch {}
  }

  async function markAll() {
    try {
      await api.put('/notifications/mark-all-read')
      setCount(0)
      setItems(i => i.map(n => ({ ...n, is_read: true })))
    } catch {}
  }

  useAdminSocket((notif) => {
    setCount(c => c + 1)
    setItems(prev => [{ id: Date.now(), ...notif, is_read: false, created_at: new Date() }, ...prev].slice(0,10))
  })

  useEffect(() => { fetchCount() }, [])

  const icon = { new_visitor:'👁', new_message:'💬', new_comment:'💬', new_like:'❤️', project_added:'🌿', project_updated:'✏️' }

  return (
    <div className="relative">
      <button onClick={() => { setOpen(!open); if (!open) fetchItems() }}
        className="relative p-2 rounded-full hover:bg-gray-100 transition">
        🔔
        {count > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-10 w-80 bg-white rounded-2xl shadow-xl border z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <span className="font-bold text-sm">Notifications</span>
            <button onClick={markAll} className="text-xs text-brand-teal hover:underline">
              Mark all read
            </button>
          </div>
          <div className="max-h-72 overflow-y-auto divide-y">
            {items.length === 0
              ? <p className="text-center text-gray-400 py-6 text-sm">No notifications</p>
              : items.map(n => (
                <div key={n.id}
                  className={`flex gap-3 px-4 py-3 text-sm ${n.is_read ? 'opacity-60' : 'bg-teal-50'}`}>
                  <span className="text-lg">{icon[n.type] || '🔔'}</span>
                  <div>
                    <p className="font-medium">{n.title}</p>
                    <p className="text-gray-500 text-xs">{n.body}</p>
                  </div>
                </div>
              ))
            }
          </div>
        </div>
      )}
    </div>
  )
}
