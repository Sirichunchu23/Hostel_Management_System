import { useState, useEffect } from 'react'
import { MdNotifications, MdClose, MdDoneAll } from 'react-icons/md'
import { notificationAPI } from '../../services/api'
import { formatDistanceToNow } from 'date-fns'

const typeColors = {
  fee_reminder: 'bg-amber-100 text-amber-600',
  maintenance: 'bg-blue-100 text-blue-600',
  announcement: 'bg-purple-100 text-purple-600',
  alert: 'bg-red-100 text-red-600',
  general: 'bg-gray-100 text-gray-600',
  event: 'bg-emerald-100 text-emerald-600',
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  const fetchNotifications = async () => {
    try {
      const { data } = await notificationAPI.getAll()
      setNotifications(data.notifications)
      setUnreadCount(data.unreadCount)
    } catch {}
  }

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllRead()
      setUnreadCount(0)
      fetchNotifications()
    } catch {}
  }

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markRead(id)
      fetchNotifications()
    } catch {}
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl hover:bg-gray-100 text-gray-600 transition-colors"
      >
        <MdNotifications className="text-xl" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-20 overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">Notifications</h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button onClick={handleMarkAllRead} className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
                    <MdDoneAll className="text-sm" /> Mark all read
                  </button>
                )}
                <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-gray-100">
                  <MdClose className="text-sm text-gray-500" />
                </button>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-400">
                  <MdNotifications className="text-4xl mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No notifications</p>
                </div>
              ) : (
                notifications.map(n => {
                  const isRead = n.readBy?.includes(localStorage.getItem('userId'))
                  return (
                    <div key={n._id} onClick={() => handleMarkRead(n._id)}
                      className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${!isRead ? 'bg-blue-50/30' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[n.type] || typeColors.general}`}>
                          {n.type.replace('_', ' ')}
                        </span>
                        {!isRead && <div className="w-2 h-2 bg-primary-500 rounded-full mt-1 flex-shrink-0 ml-auto" />}
                      </div>
                      <p className="text-sm font-medium text-gray-800 mt-1">{n.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
