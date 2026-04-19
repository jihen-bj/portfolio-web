import { useEffect, useRef } from 'react'
import { io } from 'socket.io-client'

let socketInstance = null

export function getSocket() {
  if (!socketInstance) {
    socketInstance = io(window.location.origin, { path: '/socket.io', transports: ['websocket'] })
  }
  return socketInstance
}

export function useAdminSocket(onNotification) {
  const cbRef = useRef(onNotification)
  cbRef.current = onNotification

  useEffect(() => {
    const s = getSocket()
    s.emit('join_admin')
    const handler = (data) => cbRef.current && cbRef.current(data)
    s.on('admin_notification', handler)
    return () => s.off('admin_notification', handler)
  }, [])
}

export function useVisitorSocket(convId, onReply) {
  const cbRef = useRef(onReply)
  cbRef.current = onReply

  useEffect(() => {
    if (!convId) return
    const s = getSocket()
    s.emit('join_conversation', convId)
    const handler = (msg) => cbRef.current && cbRef.current(msg)
    s.on('new_reply', handler)
    return () => s.off('new_reply', handler)
  }, [convId])
}
