import { useState, useEffect, useCallback } from 'react'
import { complaintAPI } from '../../services/api'
import { Modal, StatusBadge, PageLoader, EmptyState, Spinner } from '../../components/common'
import { MdReport, MdRefresh, MdSend } from 'react-icons/md'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'

const PRIORITY_COLORS = { low: 'text-gray-500', medium: 'text-amber-600', high: 'text-orange-600', urgent: 'text-red-600 font-bold' }

export default function ManageComplaints() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [responseText, setResponseText] = useState('')
  const [newStatus, setNewStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const [filterStatus, setFilterStatus] = useState('')

  const fetchComplaints = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (filterStatus) params.status = filterStatus
      const { data } = await complaintAPI.getAll(params)
      setComplaints(data.complaints)
    } catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }, [filterStatus])

  useEffect(() => { fetchComplaints() }, [fetchComplaints])

  const handleRespond = async () => {
    if (!responseText.trim()) return toast.error('Enter a response')
    setSaving(true)
    try {
      await complaintAPI.respond(selected._id, { message: responseText, status: newStatus || undefined })
      toast.success('Response sent')
      setSelected(null)
      setResponseText('')
      setNewStatus('')
      fetchComplaints()
    } catch { toast.error('Failed to respond') }
    finally { setSaving(false) }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="page-title">Manage Complaints</h1><p className="text-gray-500 text-sm">{complaints.length} total complaints</p></div>
        <div className="flex gap-2">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input w-auto text-sm">
            <option value="">All Status</option>
            {['pending','in_progress','resolved','rejected','closed'].map(s => <option key={s} value={s} className="capitalize">{s.replace('_',' ')}</option>)}
          </select>
          <button onClick={fetchComplaints} className="btn-secondary"><MdRefresh /></button>
        </div>
      </div>

      <div className="card">
        {loading ? <PageLoader /> : complaints.length === 0 ? (
          <EmptyState icon={MdReport} title="No complaints" message="All clear! No complaints at the moment." />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead><tr><th>Complaint</th><th>Student</th><th>Category</th><th>Priority</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
              <tbody>
                {complaints.map(c => (
                  <tr key={c._id}>
                    <td>
                      <p className="font-medium text-sm text-gray-800">{c.title}</p>
                      <p className="text-xs text-gray-400 font-mono">{c.complaintNumber}</p>
                    </td>
                    <td className="text-sm">{c.student?.user?.name || '—'}</td>
                    <td><span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">{c.category}</span></td>
                    <td><span className={`text-xs capitalize ${PRIORITY_COLORS[c.priority]}`}>{c.priority}</span></td>
                    <td><StatusBadge status={c.status} /></td>
                    <td className="text-xs text-gray-400">{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</td>
                    <td>
                      <button onClick={() => { setSelected(c); setNewStatus(c.status); setResponseText('') }}
                        className="btn-primary text-xs py-1 px-2">View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Complaint Details" size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-900">{selected.title}</h3>
                <StatusBadge status={selected.status} />
              </div>
              <p className="text-sm text-gray-600">{selected.description}</p>
              <div className="flex gap-4 mt-3 text-xs text-gray-500">
                <span>Category: <strong>{selected.category}</strong></span>
                <span>Priority: <strong className={PRIORITY_COLORS[selected.priority]}>{selected.priority}</strong></span>
                <span>By: <strong>{selected.student?.user?.name}</strong></span>
              </div>
            </div>

            {selected.responses?.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Previous Responses</p>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selected.responses.map((r, i) => (
                    <div key={i} className="bg-blue-50 rounded-xl p-3">
                      <p className="text-xs font-medium text-blue-700">{r.respondedBy?.name} · {formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}</p>
                      <p className="text-sm text-gray-700 mt-1">{r.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="label">Your Response</label>
              <textarea value={responseText} onChange={e => setResponseText(e.target.value)} className="input" rows={3} placeholder="Type your response..." />
            </div>
            <div>
              <label className="label">Update Status</label>
              <select value={newStatus} onChange={e => setNewStatus(e.target.value)} className="input">
                {['pending','in_progress','resolved','rejected','closed'].map(s => <option key={s} value={s} className="capitalize">{s.replace('_',' ')}</option>)}
              </select>
            </div>
            <button onClick={handleRespond} disabled={saving} className="btn-primary w-full justify-center">
              {saving ? <Spinner size="sm" /> : <MdSend />}Send Response
            </button>
          </div>
        )}
      </Modal>
    </div>
  )
}
