import { useState, useEffect } from 'react'
import { notificationAPI } from '../../services/api'
import { Modal, PageLoader, EmptyState, Spinner } from '../../components/common'
import { MdNotifications, MdAdd, MdDelete, MdRefresh } from 'react-icons/md'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'

export default function ManageNotifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title: '', message: '', type: 'announcement', targetRole: 'all', priority: 'normal' })

  const fetch = async () => {
    setLoading(true)
    try {
      const { data } = await notificationAPI.getAll()
      setNotifications(data.notifications)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const handleCreate = async () => {
    if (!form.title || !form.message) return toast.error('Fill all required fields')
    setSaving(true)
    try {
      await notificationAPI.create(form)
      toast.success('Notification sent!')
      setModal(false)
      setForm({ title: '', message: '', type: 'announcement', targetRole: 'all', priority: 'normal' })
      fetch()
    } catch { toast.error('Failed to send') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    try { await notificationAPI.delete(id); toast.success('Deleted'); fetch() } catch { toast.error('Failed') }
  }

  const TYPE_COLORS = { announcement: 'bg-purple-100 text-purple-700', fee_reminder: 'bg-amber-100 text-amber-700', maintenance: 'bg-blue-100 text-blue-700', alert: 'bg-red-100 text-red-700', general: 'bg-gray-100 text-gray-700', event: 'bg-emerald-100 text-emerald-700' }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="page-title">Notifications</h1></div>
        <div className="flex gap-2">
          <button onClick={fetch} className="btn-secondary"><MdRefresh /></button>
          <button onClick={() => setModal(true)} className="btn-primary"><MdAdd />Create Notification</button>
        </div>
      </div>

      <div className="card space-y-3">
        {loading ? <PageLoader /> : notifications.length === 0 ? (
          <EmptyState icon={MdNotifications} title="No notifications" message="Create your first announcement." />
        ) : notifications.map(n => (
          <div key={n._id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${TYPE_COLORS[n.type] || TYPE_COLORS.general}`}>
              {n.type.replace('_',' ')}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-gray-800 text-sm">{n.title}</p>
                <span className="text-xs bg-white border border-gray-200 text-gray-500 px-2 py-0.5 rounded-full">→ {n.targetRole}</span>
              </div>
              <p className="text-sm text-gray-600 mt-0.5 line-clamp-2">{n.message}</p>
              <p className="text-xs text-gray-400 mt-1">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</p>
            </div>
            <button onClick={() => handleDelete(n._id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400"><MdDelete /></button>
          </div>
        ))}
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Create Notification">
        <div className="space-y-4">
          <div><label className="label">Title *</label><input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="input" placeholder="Notification title" /></div>
          <div><label className="label">Message *</label><textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="input" rows={4} placeholder="Notification message..." /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="input">
                {['announcement','fee_reminder','maintenance','event','alert','general'].map(t => <option key={t} value={t} className="capitalize">{t.replace('_',' ')}</option>)}
              </select>
            </div>
            <div><label className="label">Target Role</label>
              <select value={form.targetRole} onChange={e => setForm({ ...form, targetRole: e.target.value })} className="input">
                {['all','student','warden','admin'].map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
              </select>
            </div>
          </div>
          <div><label className="label">Priority</label>
            <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className="input">
              {['low','normal','high'].map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={handleCreate} disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? <Spinner size="sm" /> : null}Send Notification
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
