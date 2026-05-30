import { useState, useEffect, useCallback } from 'react'
import { roomAPI, studentAPI } from '../../services/api'
import { Modal, ConfirmDialog, StatusBadge, SearchInput, PageLoader, EmptyState, Spinner } from '../../components/common'
import { MdMeetingRoom, MdAdd, MdEdit, MdDelete, MdPeople, MdRefresh } from 'react-icons/md'
import toast from 'react-hot-toast'

const INITIAL_ROOM = { roomNumber: '', block: '', floor: '1', type: 'Double', capacity: '2', pricePerMonth: '', amenities: '', description: '' }

const TYPE_COLORS = { Single: 'bg-blue-50 text-blue-700', Double: 'bg-emerald-50 text-emerald-700', Triple: 'bg-purple-50 text-purple-700', Dormitory: 'bg-amber-50 text-amber-700' }

export default function ManageRooms() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState({ open: false, mode: 'add', room: null })
  const [allocModal, setAllocModal] = useState({ open: false, roomId: null })
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null })
  const [form, setForm] = useState(INITIAL_ROOM)
  const [students, setStudents] = useState([])
  const [selectedStudent, setSelectedStudent] = useState('')
  const [saving, setSaving] = useState(false)
  const [filterStatus, setFilterStatus] = useState('')

  const fetchRooms = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await roomAPI.getAll(filterStatus ? { status: filterStatus } : {})
      setRooms(data.rooms)
    } catch { toast.error('Failed to load rooms') }
    finally { setLoading(false) }
  }, [filterStatus])

  useEffect(() => { fetchRooms() }, [fetchRooms])

  const openAllocate = async (roomId) => {
    try {
      const { data } = await studentAPI.getAll({ limit: 200 })
      setStudents(data.students)
      setSelectedStudent('')
      setAllocModal({ open: true, roomId })
    } catch { toast.error('Failed to load students') }
  }

  const handleAllocate = async () => {
    if (!selectedStudent) return toast.error('Please select a student')
    setSaving(true)
    try {
      await roomAPI.allocate({ studentId: selectedStudent, roomId: allocModal.roomId })
      toast.success('Room allocated successfully')
      setAllocModal({ open: false })
      fetchRooms()
    } catch (err) { toast.error(err.response?.data?.message || 'Allocation failed') }
    finally { setSaving(false) }
  }

  const handleSaveRoom = async () => {
    setSaving(true)
    try {
      const payload = { ...form, amenities: form.amenities.split(',').map(a => a.trim()).filter(Boolean), floor: Number(form.floor), capacity: Number(form.capacity), pricePerMonth: Number(form.pricePerMonth) }
      if (modal.mode === 'add') { await roomAPI.create(payload); toast.success('Room created') }
      else { await roomAPI.update(modal.room._id, payload); toast.success('Room updated') }
      setModal({ open: false })
      fetchRooms()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setSaving(true)
    try {
      await roomAPI.delete(deleteModal.id)
      toast.success('Room deleted')
      setDeleteModal({ open: false })
      fetchRooms()
    } catch (err) { toast.error(err.response?.data?.message || 'Cannot delete') }
    finally { setSaving(false) }
  }

  const openEdit = (r) => {
    setForm({ roomNumber: r.roomNumber, block: r.block, floor: String(r.floor), type: r.type, capacity: String(r.capacity), pricePerMonth: String(r.pricePerMonth), amenities: (r.amenities || []).join(', '), description: r.description || '' })
    setModal({ open: true, mode: 'edit', room: r })
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="page-title">Manage Rooms</h1><p className="text-gray-500 text-sm">{rooms.length} rooms total</p></div>
        <div className="flex gap-2">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input w-auto text-sm">
            <option value="">All Status</option>
            {['available','occupied','maintenance','reserved'].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
          <button onClick={fetchRooms} className="btn-secondary"><MdRefresh /></button>
          <button onClick={() => { setForm(INITIAL_ROOM); setModal({ open: true, mode: 'add', room: null }) }} className="btn-primary"><MdAdd />Add Room</button>
        </div>
      </div>

      {loading ? <PageLoader /> : rooms.length === 0 ? (
        <EmptyState icon={MdMeetingRoom} title="No rooms found" message="Add your first room to get started." />
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {rooms.map(r => (
            <div key={r._id} className="card-hover">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-gray-900">{r.roomNumber}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${TYPE_COLORS[r.type]}`}>{r.type}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-0.5">Block {r.block} · Floor {r.floor}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center bg-gray-50 rounded-xl p-3 mb-3">
                <div><div className="text-lg font-bold text-gray-800">{r.capacity}</div><div className="text-xs text-gray-500">Capacity</div></div>
                <div><div className="text-lg font-bold text-primary-600">{r.occupiedCount}</div><div className="text-xs text-gray-500">Occupied</div></div>
                <div><div className="text-lg font-bold text-emerald-600">{r.vacantCount}</div><div className="text-xs text-gray-500">Vacant</div></div>
              </div>

              <div className="text-sm font-semibold text-gray-800 mb-2">₹{r.pricePerMonth?.toLocaleString()}<span className="text-xs font-normal text-gray-400">/month</span></div>

              {r.amenities?.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {r.amenities.slice(0, 3).map(a => <span key={a} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{a}</span>)}
                  {r.amenities.length > 3 && <span className="text-xs text-gray-400">+{r.amenities.length - 3}</span>}
                </div>
              )}

              <div className="flex gap-2 mt-3">
                {r.status === 'available' && r.vacantCount > 0 && (
                  <button onClick={() => openAllocate(r._id)} className="flex-1 btn-success text-xs py-1.5 justify-center"><MdPeople className="text-sm" />Allocate</button>
                )}
                <button onClick={() => openEdit(r)} className="p-2 rounded-xl hover:bg-blue-50 text-blue-600 transition-colors"><MdEdit /></button>
                <button onClick={() => setDeleteModal({ open: true, id: r._id })} className="p-2 rounded-xl hover:bg-red-50 text-red-500 transition-colors"><MdDelete /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Room Modal */}
      <Modal isOpen={modal.open} onClose={() => setModal({ open: false })} title={modal.mode === 'add' ? 'Add New Room' : 'Edit Room'}>
        <div className="grid grid-cols-2 gap-4">
          {[['roomNumber','Room Number','101'],['block','Block','A'],['floor','Floor Number','1'],['capacity','Capacity','2'],['pricePerMonth','Price/Month','2500']].map(([name, label, ph]) => (
            <div key={name}><label className="label">{label}</label>
              <input type="text" value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })} placeholder={ph} className="input" />
            </div>
          ))}
          <div><label className="label">Room Type</label>
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="input">
              {['Single','Double','Triple','Dormitory'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="col-span-2"><label className="label">Amenities (comma-separated)</label>
            <input type="text" value={form.amenities} onChange={e => setForm({ ...form, amenities: e.target.value })} placeholder="WiFi, AC, Attached Bathroom" className="input" />
          </div>
          <div className="col-span-2"><label className="label">Description</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input" rows={2} />
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={() => setModal({ open: false })} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleSaveRoom} disabled={saving} className="btn-primary flex-1 justify-center">
            {saving ? <><Spinner size="sm" />Saving...</> : 'Save Room'}
          </button>
        </div>
      </Modal>

      {/* Allocate Room Modal */}
      <Modal isOpen={allocModal.open} onClose={() => setAllocModal({ open: false })} title="Allocate Room to Student">
        <div>
          <label className="label">Select Student</label>
          <select value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)} className="input">
            <option value="">Choose a student...</option>
            {students.filter(s => s.status === 'active').map(s => (
              <option key={s._id} value={s._id}>{s.user?.name} — {s.studentId} ({s.course} Yr {s.year})</option>
            ))}
          </select>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={() => setAllocModal({ open: false })} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleAllocate} disabled={saving} className="btn-primary flex-1 justify-center">
            {saving ? <><Spinner size="sm" />Allocating...</> : 'Allocate Room'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false })}
        onConfirm={handleDelete} loading={saving} title="Delete Room" message="This will permanently delete the room." />
    </div>
  )
}
