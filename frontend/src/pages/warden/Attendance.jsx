import { useState, useEffect } from 'react'
import { attendanceAPI, studentAPI } from '../../services/api'
import { PageLoader, StatusBadge, EmptyState, Spinner } from '../../components/common'
import { MdEventNote, MdCheck, MdSave } from 'react-icons/md'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export default function WardenAttendance() {
  const [students, setStudents] = useState([])
  const [attendance, setAttendance] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [existingRecords, setExistingRecords] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [studentsRes, attendanceRes] = await Promise.all([
          studentAPI.getAll({ limit: 200 }),
          attendanceAPI.getAll({ date })
        ])
        const studs = studentsRes.data.students
        setStudents(studs)
        setExistingRecords(attendanceRes.data.records)

        // Build attendance map from existing records
        const map = {}
        studs.forEach(s => {
          const existing = attendanceRes.data.records.find(r => r.student?._id === s._id || r.student === s._id)
          map[s._id] = existing?.status || 'present'
        })
        setAttendance(map)
      } catch { toast.error('Failed to load') }
      finally { setLoading(false) }
    }
    fetchData()
  }, [date])

  const handleSave = async () => {
    setSaving(true)
    try {
      const records = students.map(s => ({ studentId: s._id, status: attendance[s._id] || 'present' }))
      await attendanceAPI.markBulk({ date, records })
      toast.success(`Attendance saved for ${records.length} students!`)
    } catch { toast.error('Failed to save attendance') }
    finally { setSaving(false) }
  }

  const markAll = (status) => {
    const map = {}
    students.forEach(s => { map[s._id] = status })
    setAttendance(map)
  }

  const STATUS_OPTS = ['present', 'absent', 'late', 'leave']
  const STATUS_COLORS = {
    present: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    absent: 'bg-red-100 text-red-700 border-red-200',
    late: 'bg-amber-100 text-amber-700 border-amber-200',
    leave: 'bg-blue-100 text-blue-700 border-blue-200',
  }

  const presentCount = Object.values(attendance).filter(s => s === 'present').length
  const absentCount = Object.values(attendance).filter(s => s === 'absent').length

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Mark Attendance</h1>
          <p className="text-gray-500 text-sm">{students.length} students · Present: {presentCount} · Absent: {absentCount}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input w-auto text-sm" />
          <button onClick={() => markAll('present')} className="btn-success text-sm py-2"><MdCheck />All Present</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? <><Spinner size="sm" />Saving...</> : <><MdSave />Save Attendance</>}
          </button>
        </div>
      </div>

      {loading ? <PageLoader /> : students.length === 0 ? (
        <EmptyState icon={MdEventNote} title="No students" message="No student accounts found." />
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>ID / Roll</th>
                  <th>Course</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s._id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-bold text-sm flex-shrink-0">
                          {s.user?.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-sm text-gray-800">{s.user?.name}</p>
                          <p className="text-xs text-gray-400">{s.user?.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="text-xs font-mono text-gray-600">{s.studentId}</p>
                      <p className="text-xs text-gray-400">{s.rollNumber}</p>
                    </td>
                    <td className="text-sm text-gray-600">{s.course} · Yr {s.year}</td>
                    <td>
                      <div className="flex gap-1 flex-wrap">
                        {STATUS_OPTS.map(opt => (
                          <button key={opt} onClick={() => setAttendance({ ...attendance, [s._id]: opt })}
                            className={`text-xs px-2.5 py-1 rounded-lg border font-medium capitalize transition-all ${attendance[s._id] === opt ? STATUS_COLORS[opt] : 'bg-white text-gray-400 border-gray-200 hover:border-gray-300'}`}>
                            {opt}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end mt-4">
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? <><Spinner size="sm" />Saving...</> : <><MdSave />Save All Attendance</>}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
