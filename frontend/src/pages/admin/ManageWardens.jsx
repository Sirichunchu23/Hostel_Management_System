import { useState, useEffect } from 'react'
import { userAPI } from '../../services/api'
import { Modal, PageLoader, EmptyState, Spinner, StatusBadge } from '../../components/common'
import { MdSecurity, MdAdd, MdToggleOn, MdToggleOff, MdRefresh } from 'react-icons/md'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function ManageWardens() {
  const [wardens, setWardens] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })

  const fetchWardens = async () => {
    setLoading(true)
    try {
      const { data } = await userAPI.getAll({ role: 'warden' })
      setWardens(data.users)
    } catch { toast.error('Failed to load wardens') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchWardens() }, [])

  const handleCreate = async () => {
    if (!form.name || !form.email) return toast.error('Name and email are required')
    setSaving(true)
    try {
      await userAPI.createWarden(form)
      toast.success('Warden account created!')
      setModal(false)
      setForm({ name: '', email: '', password: '', phone: '' })
      fetchWardens()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create warden')
    } finally { setSaving(false) }
  }

  const handleToggle = async (id, name, isActive) => {
    try {
      await userAPI.toggle(id)
      toast.success(`${name} ${isActive ? 'deactivated' : 'activated'}`)
      fetchWardens()
    } catch { toast.error('Failed to update status') }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Manage Wardens</h1>
          <p className="text-gray-500 text-sm">{wardens.length} warden accounts</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchWardens} className="btn-secondary"><MdRefresh /></button>
          <button onClick={() => setModal(true)} className="btn-primary"><MdAdd />Add Warden</button>
        </div>
      </div>

      <div className="card">
        {loading ? <PageLoader /> : wardens.length === 0 ? (
          <EmptyState icon={MdSecurity} title="No wardens" message="Add warden accounts to manage hostel blocks." action={
            <button onClick={() => setModal(true)} className="btn-primary"><MdAdd />Add Warden</button>
          } />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {wardens.map(w => (
              <div key={w._id} className="bg-gradient-to-br from-purple-50 to-white border border-purple-100 rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                    {w.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{w.name}</p>
                    <p className="text-xs text-gray-500">{w.email}</p>
                  </div>
                </div>
                <div className="space-y-1 text-sm text-gray-600 mb-4">
                  <p>📞 {w.phone || 'No phone'}</p>
                  <p>📅 Joined {format(new Date(w.createdAt), 'dd MMM yyyy')}</p>
                </div>
                <div className="flex items-center justify-between">
                  <StatusBadge status={w.isActive ? 'active' : 'inactive'} />
                  <button
                    onClick={() => handleToggle(w._id, w.name, w.isActive)}
                    className={`flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${w.isActive ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
                  >
                    {w.isActive ? <><MdToggleOn className="text-base" />Deactivate</> : <><MdToggleOff className="text-base" />Activate</>}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Add New Warden">
        <div className="space-y-4">
          <div>
            <label className="label">Full Name *</label>
            <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input" placeholder="Rajesh Kumar" />
          </div>
          <div>
            <label className="label">Email Address *</label>
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="input" placeholder="warden@hostel.com" />
          </div>
          <div>
            <label className="label">Phone Number</label>
            <input type="text" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="input" placeholder="9876543210" />
          </div>
          <div>
            <label className="label">Password <span className="text-gray-400 font-normal">(default: warden@123)</span></label>
            <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="input" placeholder="Leave blank for default" />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={handleCreate} disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? <><Spinner size="sm" />Creating...</> : 'Create Warden'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
