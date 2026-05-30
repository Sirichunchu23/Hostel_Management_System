import { useState, useEffect, useCallback } from 'react'
import { studentAPI } from '../../services/api'
import { Modal, ConfirmDialog, StatusBadge, SearchInput, Pagination, PageLoader, EmptyState, Spinner } from '../../components/common'
import { MdPeople, MdAdd, MdEdit, MdDelete, MdPerson, MdRefresh } from 'react-icons/md'
import toast from 'react-hot-toast'

const INITIAL_FORM = {
  name: '', email: '', password: '', phone: '', course: '', year: '1',
  department: '', gender: '', rollNumber: '', parentName: '', parentPhone: '', bloodGroup: ''
}

export default function ManageStudents() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [modal, setModal] = useState({ open: false, mode: 'add', student: null })
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null })
  const [form, setForm] = useState(INITIAL_FORM)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const fetchStudents = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await studentAPI.getAll({ page, limit: 10, search })
      setStudents(data.students)
      setPages(data.pages)
      setTotal(data.total)
    } catch { toast.error('Failed to load students') }
    finally { setLoading(false) }
  }, [page, search])

  useEffect(() => { fetchStudents() }, [fetchStudents])

  const openAdd = () => { setForm(INITIAL_FORM); setModal({ open: true, mode: 'add', student: null }) }
  const openEdit = (s) => {
    setForm({
      name: s.user?.name || '', email: s.user?.email || '', phone: s.user?.phone || '',
      course: s.course, year: String(s.year), department: s.department,
      gender: s.gender || '', rollNumber: s.rollNumber || '',
      parentName: s.parentName || '', parentPhone: s.parentPhone || '',
      bloodGroup: s.bloodGroup || '', password: ''
    })
    setModal({ open: true, mode: 'edit', student: s })
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      if (modal.mode === 'add') {
        await studentAPI.create(form)
        toast.success('Student created successfully')
      } else {
        await studentAPI.update(modal.student._id, form)
        toast.success('Student updated successfully')
      }
      setModal({ open: false })
      fetchStudents()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await studentAPI.delete(deleteModal.id)
      toast.success('Student deleted')
      setDeleteModal({ open: false })
      fetchStudents()
    } catch { toast.error('Failed to delete') }
    finally { setDeleting(false) }
  }

  const F = ({ label, name, type = 'text', placeholder, options, required = true, half }) => (
    <div className={half ? '' : 'md:col-span-2'}>
      <label className="label">{label}</label>
      {options ? (
        <select name={name} value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })} className="input">
          <option value="">Select {label}</option>
          {options.map(o => <option key={o.value||o} value={o.value||o}>{o.label||o}</option>)}
        </select>
      ) : (
        <input type={type} name={name} value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })}
          placeholder={placeholder} className="input" required={required} />
      )}
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Manage Students</h1>
          <p className="text-gray-500 text-sm">{total} students registered</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchStudents} className="btn-secondary"><MdRefresh /> Refresh</button>
          <button onClick={openAdd} className="btn-primary"><MdAdd /> Add Student</button>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }} placeholder="Search by name, email, ID..." />
        </div>

        {loading ? <PageLoader /> : students.length === 0 ? (
          <EmptyState icon={MdPeople} title="No students found" message="Add your first student or adjust your search." action={<button onClick={openAdd} className="btn-primary"><MdAdd />Add Student</button>} />
        ) : (
          <>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>ID</th>
                    <th>Course / Dept</th>
                    <th>Year</th>
                    <th>Status</th>
                    <th>Fee Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(s => (
                    <tr key={s._id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-sm flex-shrink-0">
                            {s.user?.avatar ? <img src={s.user.avatar} className="w-8 h-8 rounded-full object-cover" alt="" /> : s.user?.name?.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800 text-sm">{s.user?.name}</p>
                            <p className="text-xs text-gray-400">{s.user?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td><span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">{s.studentId}</span></td>
                      <td>
                        <p className="text-sm text-gray-700">{s.course}</p>
                        <p className="text-xs text-gray-400">{s.department}</p>
                      </td>
                      <td><span className="text-sm">{s.year}</span></td>
                      <td><StatusBadge status={s.status} /></td>
                      <td><StatusBadge status={s.feeStatus} /></td>
                      <td>
                        <div className="flex gap-1">
                          <button onClick={() => openEdit(s)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"><MdEdit className="text-base" /></button>
                          <button onClick={() => setDeleteModal({ open: true, id: s._id })} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"><MdDelete className="text-base" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end mt-4">
              <Pagination page={page} pages={pages} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modal.open} onClose={() => setModal({ open: false })}
        title={modal.mode === 'add' ? 'Add New Student' : 'Edit Student'} size="lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <F label="Full Name" name="name" placeholder="Arjun Sharma" half />
          <F label="Email" name="email" type="email" placeholder="arjun@email.com" half />
          {modal.mode === 'add' && <F label="Password" name="password" type="password" placeholder="Min 6 chars" half />}
          <F label="Phone" name="phone" placeholder="9876543210" required={false} half />
          <F label="Course" name="course" placeholder="B.Tech" half />
          <F label="Department" name="department" placeholder="Computer Science" half />
          <F label="Year" name="year" options={[1,2,3,4,5,6].map(y => ({ value: String(y), label: `Year ${y}` }))} half />
          <F label="Gender" name="gender" options={['Male','Female','Other']} required={false} half />
          <F label="Roll Number" name="rollNumber" placeholder="CS2022001" required={false} half />
          <F label="Blood Group" name="bloodGroup" options={['A+','A-','B+','B-','O+','O-','AB+','AB-']} required={false} half />
          <F label="Parent Name" name="parentName" placeholder="Parent full name" required={false} half />
          <F label="Parent Phone" name="parentPhone" placeholder="9876001001" required={false} half />
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={() => setModal({ open: false })} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
            {saving ? <><Spinner size="sm" />Saving...</> : modal.mode === 'add' ? 'Add Student' : 'Save Changes'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false })}
        onConfirm={handleDelete} loading={deleting}
        title="Delete Student" message="Are you sure? This will deactivate the student account." />
    </div>
  )
}
