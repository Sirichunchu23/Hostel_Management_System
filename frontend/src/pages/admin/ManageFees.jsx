import { useState, useEffect, useCallback } from 'react'
import { feeAPI, studentAPI } from '../../services/api'
import { Modal, StatusBadge, SearchInput, Pagination, PageLoader, EmptyState, Spinner } from '../../components/common'
import { MdPayment, MdAdd, MdCheck, MdRefresh } from 'react-icons/md'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function ManageFees() {
  const [fees, setFees] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState({ open: false, mode: 'add', fee: null })
  const [payModal, setPayModal] = useState({ open: false, id: null })
  const [students, setStudents] = useState([])
  const [filterStatus, setFilterStatus] = useState('')
  const [totalCollected, setTotalCollected] = useState(0)
  const [saving, setSaving] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [form, setForm] = useState({ student: '', amount: '', month: new Date().getMonth() + 1, year: new Date().getFullYear(), dueDate: '' })
  const [payForm, setPayForm] = useState({ paymentMethod: 'cash', transactionId: '' })

  const fetchFees = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 15 }
      if (filterStatus) params.status = filterStatus
      const { data } = await feeAPI.getAll(params)
      setFees(data.fees)
      setTotal(data.total)
      setTotalCollected(data.totalCollected)
    } catch { toast.error('Failed to load fees') }
    finally { setLoading(false) }
  }, [page, filterStatus])

  useEffect(() => { fetchFees() }, [fetchFees])

  const openAdd = async () => {
    const { data } = await studentAPI.getAll({ limit: 200 })
    setStudents(data.students)
    setForm({ student: '', amount: '', month: new Date().getMonth() + 1, year: new Date().getFullYear(), dueDate: '' })
    setModal({ open: true, mode: 'add' })
  }

  const handleCreate = async () => {
    setSaving(true)
    try {
      await feeAPI.create(form)
      toast.success('Fee record created')
      setModal({ open: false })
      fetchFees()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleMarkPaid = async () => {
    setSaving(true)
    try {
      await feeAPI.markPaid(payModal.id, payForm)
      toast.success('Payment recorded!')
      setPayModal({ open: false })
      fetchFees()
    } catch { toast.error('Failed to update') }
    finally { setSaving(false) }
  }

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Fee Management</h1>
          <p className="text-gray-500 text-sm">Total collected: <strong className="text-emerald-600">₹{totalCollected.toLocaleString()}</strong></p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1) }} className="input w-auto text-sm">
            <option value="">All Status</option>
            {['pending','paid','overdue','waived'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button onClick={fetchFees} className="btn-secondary"><MdRefresh /></button>
          <button onClick={openAdd} className="btn-primary"><MdAdd />Add Fee</button>
        </div>
      </div>

      <div className="card">
        {loading ? <PageLoader /> : fees.length === 0 ? (
          <EmptyState icon={MdPayment} title="No fee records" message="Create fee records for students." />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th><th>Month / Year</th><th>Amount</th><th>Due Date</th><th>Status</th><th>Receipt</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {fees.map(f => (
                  <tr key={f._id}>
                    <td>
                      <p className="font-medium text-sm">{f.student?.user?.name}</p>
                      <p className="text-xs text-gray-400">{f.student?.studentId}</p>
                    </td>
                    <td className="text-sm">{MONTHS[f.month - 1]} {f.year}</td>
                    <td className="text-sm font-semibold">₹{f.amount?.toLocaleString()}</td>
                    <td className="text-sm text-gray-500">{f.dueDate ? format(new Date(f.dueDate), 'dd MMM yyyy') : '—'}</td>
                    <td><StatusBadge status={f.status} /></td>
                    <td className="text-xs font-mono text-gray-500">{f.receiptNumber || '—'}</td>
                    <td>
                      {f.status !== 'paid' && (
                        <button onClick={() => setPayModal({ open: true, id: f._id })} className="btn-success text-xs py-1 px-2">
                          <MdCheck className="text-sm" />Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Fee Modal */}
      <Modal isOpen={modal.open} onClose={() => setModal({ open: false })} title="Create Fee Record">
        <div className="space-y-4">
          <div><label className="label">Student</label>
            <select value={form.student} onChange={e => setForm({ ...form, student: e.target.value })} className="input">
              <option value="">Select student</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.user?.name} — {s.studentId}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Amount (₹)</label><input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="input" placeholder="2500" /></div>
            <div><label className="label">Month</label>
              <select value={form.month} onChange={e => setForm({ ...form, month: e.target.value })} className="input">
                {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <div><label className="label">Year</label><input type="number" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} className="input" /></div>
            <div><label className="label">Due Date</label><input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} className="input" /></div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setModal({ open: false })} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={handleCreate} disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? <Spinner size="sm" /> : null}Create Fee
            </button>
          </div>
        </div>
      </Modal>

      {/* Mark Paid Modal */}
      <Modal isOpen={payModal.open} onClose={() => setPayModal({ open: false })} title="Record Payment">
        <div className="space-y-4">
          <div><label className="label">Payment Method</label>
            <select value={payForm.paymentMethod} onChange={e => setPayForm({ ...payForm, paymentMethod: e.target.value })} className="input">
              {['cash','online','bank_transfer','upi'].map(m => <option key={m} value={m} className="capitalize">{m.replace('_',' ')}</option>)}
            </select>
          </div>
          <div><label className="label">Transaction ID (optional)</label>
            <input type="text" value={payForm.transactionId} onChange={e => setPayForm({ ...payForm, transactionId: e.target.value })} className="input" placeholder="TXN123456" />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setPayModal({ open: false })} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={handleMarkPaid} disabled={saving} className="btn-success flex-1 justify-center">
              {saving ? <Spinner size="sm" /> : <MdCheck />}Confirm Payment
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
