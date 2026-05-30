import { useState, useEffect } from 'react'
import { feeAPI } from '../../services/api'
import { PageLoader, StatusBadge, EmptyState } from '../../components/common'
import { MdPayment, MdCheck, MdReceipt } from 'react-icons/md'
import { format } from 'date-fns'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function StudentFees() {
  const [fees, setFees] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalPaid, setTotalPaid] = useState(0)
  const [totalPending, setTotalPending] = useState(0)

  useEffect(() => {
    feeAPI.getAll().then(r => {
      setFees(r.data.fees)
      const paid = r.data.fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.amount, 0)
      const pending = r.data.fees.filter(f => f.status !== 'paid').reduce((s, f) => s + f.amount, 0)
      setTotalPaid(paid)
      setTotalPending(pending)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  return (
    <div className="space-y-5">
      <h1 className="page-title">My Fees</h1>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-center">
          <div className="text-2xl font-extrabold text-emerald-600">₹{totalPaid.toLocaleString()}</div>
          <div className="text-xs text-emerald-700 font-medium mt-1">Total Paid</div>
        </div>
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 text-center">
          <div className="text-2xl font-extrabold text-amber-600">₹{totalPending.toLocaleString()}</div>
          <div className="text-xs text-amber-700 font-medium mt-1">Total Pending</div>
        </div>
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 text-center">
          <div className="text-2xl font-extrabold text-blue-600">{fees.length}</div>
          <div className="text-xs text-blue-700 font-medium mt-1">Total Records</div>
        </div>
      </div>

      {/* Fee Records */}
      <div className="card">
        {fees.length === 0 ? (
          <EmptyState icon={MdPayment} title="No fee records" message="No fee records found for your account." />
        ) : (
          <div className="space-y-3">
            {fees.map(f => (
              <div key={f._id} className={`rounded-xl p-4 border ${f.status === 'paid' ? 'bg-emerald-50 border-emerald-100' : f.status === 'overdue' ? 'bg-red-50 border-red-100' : 'bg-amber-50 border-amber-100'}`}>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <p className="font-bold text-gray-900 text-base">₹{f.amount?.toLocaleString()}</p>
                    <p className="text-sm text-gray-600">{MONTHS[f.month - 1]} {f.year}</p>
                  </div>
                  <StatusBadge status={f.status} />
                </div>
                <div className="flex items-center gap-4 mt-3 text-xs text-gray-500 flex-wrap">
                  <span>Due: {f.dueDate ? format(new Date(f.dueDate), 'dd MMM yyyy') : '—'}</span>
                  {f.status === 'paid' && f.paidDate && <span>Paid: {format(new Date(f.paidDate), 'dd MMM yyyy')}</span>}
                  {f.status === 'paid' && f.paymentMethod && <span className="capitalize">via {f.paymentMethod.replace('_',' ')}</span>}
                  {f.receiptNumber && (
                    <span className="flex items-center gap-1 font-mono bg-white px-2 py-0.5 rounded-full border">
                      <MdReceipt className="text-emerald-500" />{f.receiptNumber}
                    </span>
                  )}
                </div>
                {f.status !== 'paid' && (
                  <div className="mt-3">
                    <a href="#" onClick={e => { e.preventDefault(); alert('Online payment gateway integration placeholder. Contact admin/warden to pay.') }}
                      className="inline-flex items-center gap-1 bg-primary-600 text-white text-xs font-semibold px-4 py-1.5 rounded-lg hover:bg-primary-700 transition-colors">
                      <MdCheck className="text-sm" /> Pay Now
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
