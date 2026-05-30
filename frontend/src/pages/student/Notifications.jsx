import { useState, useEffect } from 'react'
import { notificationAPI } from '../../services/api'
import { PageLoader, EmptyState } from '../../components/common'
import { MdNotifications, MdDoneAll } from 'react-icons/md'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'

const TYPE_COLORS = {
  fee_reminder: 'bg-amber-100 text-amber-700 border-amber-200',
  maintenance: 'bg-blue-100 text-blue-700 border-blue-200',
  announcement: 'bg-purple-100 text-purple-700 border-purple-200',
  alert: 'bg-red-100 text-red-700 border-red-200',
  general: 'bg-gray-100 text-gray-600 border-gray-200',
  event: 'bg-emerald-100 text-emerald-700 border-emerald-200',
}

const TYPE_ICONS = {
  fee_reminder: '💰', maintenance: '🔧', announcement: '📢', alert: '🚨', general: '📋', event: '🎉'
}

export default function StudentNotifications() {
  const [notifications, setNotifications] = useState([])
  const [unread, setUnread] = useState(0)
  const [loading, setLoading] = useState(true)

  const fetchNotifications = async () => {
    setLoading(true)
    try {
      const { data } = await notificationAPI.getAll()
      setNotifications(data.notifications)
      setUnread(data.unreadCount)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchNotifications() }, [])

  const markAllRead = async () => {
    try {
      await notificationAPI.markAllRead()
      toast.success('All marked as read')
      fetchNotifications()
    } catch { toast.error('Failed') }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Notifications</h1>
          {unread > 0 && <p className="text-sm text-primary-600 font-medium">{unread} unread notification{unread > 1 ? 's' : ''}</p>}
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="btn-secondary text-sm">
            <MdDoneAll />Mark all as read
          </button>
        )}
      </div>

      {loading ? <PageLoader /> : notifications.length === 0 ? (
        <div className="card">
          <EmptyState icon={MdNotifications} title="No notifications" message="You're all caught up! Check back later for updates." />
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map(n => {
            const userId = localStorage.getItem('userId')
            const isRead = n.readBy?.some(id => id === userId)
            return (
              <div key={n._id} className={`card transition-all ${!isRead ? 'border-l-4 border-l-primary-500 bg-blue-50/30' : ''}`}>
                <div className="flex items-start gap-4">
                  <div className="text-2xl flex-shrink-0">{TYPE_ICONS[n.type] || '📋'}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-gray-900 text-sm">{n.title}</h3>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${TYPE_COLORS[n.type] || TYPE_COLORS.general}`}>
                          {n.type.replace('_', ' ')}
                        </span>
                        {!isRead && <span className="w-2 h-2 bg-primary-500 rounded-full" />}
                      </div>
                      <span className="text-xs text-gray-400 flex-shrink-0">
                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1 leading-relaxed">{n.message}</p>
                    {n.priority === 'high' && (
                      <span className="inline-block mt-2 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">High Priority</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
