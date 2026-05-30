import { useState, useEffect } from 'react'
import { complaintAPI } from '../../services/api'
import { Modal, PageLoader, StatusBadge, EmptyState, Spinner } from '../../components/common'
import { MdAssignment, MdAdd } from 'react-icons/md'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const CATEGORIES = ['Maintenance','Cleanliness','Food','Security','Internet','Electricity','Water','Roommate','Other']
const PRIORITY_COLOR = { low: 'bg-gray-100 text-gray-600', medium: 'bg-amber-100 text-amber-700', high: 'bg-orange-100 text-orange-700', urgent: 'bg-red-100 text-red-700' }

export default function StudentComplaints() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [detailModal, setDetailModal] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', category: '', priority: 'medium' })

  const fetchComplaints = async () => {
    setLoading(true)
    try {
      const { data } = await complaintAPI.getAll()
      setComplaints(data.complaints)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchComplaints() }, [])

  const handleSubmit = async () => {
    if (!form.title || !form.description || !form.category) return toast.error('Please fill all required fields')
    setSaving(true)
    try {
      await complaintAPI.create(form)
      toast.success('Complaint submitted successfully!')
      setModal(false)
      setForm({ title: '', description: '', category: '', priority: 'medium' })
      fetchComplaints()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit')
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">My Complaints</h1>
          <p className="text-gray-500 text-sm">{complaints.length} complaint{complaints.length !== 1 ? 's' : ''} submitted</p>
        </div>
        <button onClick={() => setModal(true)} className="btn-primary"><MdAdd />New Complaint</button>
      </div>

      {loading ? <PageLoader /> : complaints.length === 0 ? (
        <div className="card">
          <EmptyState icon={MdAssignment} title="No complaints" message="Everything seems fine! Submit a complaint if you face any issues." action={
            <button onClick={() => setModal(true)} className="btn-primary"><MdAdd />Submit Complaint</button>
          } />
        </div>
      ) : (
        <div className="space-y-3">
          {complaints.map(c => (
            <div key={c._id} className="card hover:shadow-md transition-shadow cursor-pointer" onClick={() => setDetailModal(c)}>
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-gray-900">{c.title}</h3>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${PRIORITY_COLOR[c.priority]}`}>{c.priority}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{c.description}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-400 flex-wrap">
                    <span className="bg-gray-100 px-2 py-0.5 rounded-full">{c.category}</span>
                    <span className="font-mono">{c.complaintNumber}</span>
                    <span>{format(new Date(c.createdAt), 'dd MMM yyyy')}</span>
                    {c.responses?.length > 0 && <span className="text-primary-500">{c.responses.length} response{c.responses.length > 1 ? 's' : ''}</span>}
                  </div>
                </div>
                <StatusBadge status={c.status} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Complaint Modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title="Submit New Complaint">
        <div className="space-y-4">
          <div>
            <label className="label">Title *</label>
            <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="input" placeholder="Brief title of the issue" />
          </div>
          <div>
            <label className="label">Description *</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input" rows={4} placeholder="Describe the issue in detail..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Category *</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="input">
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className="input">
                {['low','medium','high','urgent'].map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={handleSubmit} disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? <><Spinner size="sm" />Submitting...</> : 'Submit Complaint'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!detailModal} onClose={() => setDetailModal(null)} title="Complaint Details" size="lg">
        {detailModal && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-gray-900 text-base">{detailModal.title}</h3>
                <p className="text-xs text-gray-400 font-mono mt-0.5">{detailModal.complaintNumber}</p>
              </div>
              <StatusBadge status={detailModal.status} />
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm text-gray-700">{detailModal.description}</p>
              <div className="flex gap-3 mt-3 text-xs text-gray-500 flex-wrap">
                <span>Category: <strong>{detailModal.category}</strong></span>
                <span>Priority: <strong>{detailModal.priority}</strong></span>
                <span>Submitted: <strong>{format(new Date(detailModal.createdAt), 'dd MMM yyyy')}</strong></span>
              </div>
            </div>
            {detailModal.responses?.length > 0 ? (
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Responses from Staff</p>
                <div className="space-y-2">
                  {detailModal.responses.map((r, i) => (
                    <div key={i} className="bg-blue-50 rounded-xl p-3">
                      <p className="text-xs font-medium text-blue-700">{r.respondedBy?.name} ({r.respondedBy?.role}) · {format(new Date(r.createdAt), 'dd MMM yyyy')}</p>
                      <p className="text-sm text-gray-700 mt-1">{r.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 rounded-xl p-4 text-center">
                <p className="text-sm text-amber-700">No response yet. Your complaint is being reviewed.</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
