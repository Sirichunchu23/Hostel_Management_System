import { useState, useEffect } from 'react'
import { studentAPI } from '../../services/api'
import { PageLoader, StatusBadge } from '../../components/common'
import { MdPerson, MdBed, MdPhone, MdEmail } from 'react-icons/md'
import { format } from 'date-fns'

export default function StudentProfile() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    studentAPI.getMe().then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />
  if (!data) return <div className="text-center text-gray-500 py-20">Profile not found</div>

  const { student, allocation } = data
  const u = student?.user

  const Row = ({ label, value }) => (
    <div className="flex justify-between py-2.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500 font-medium">{label}</span>
      <span className="text-sm text-gray-900 font-semibold">{value || '—'}</span>
    </div>
  )

  return (
    <div className="space-y-5">
      <h1 className="page-title">My Profile</h1>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Profile Card */}
        <div className="card text-center">
          <div className="w-24 h-24 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl flex items-center justify-center text-4xl font-bold text-white mx-auto mb-4">
            {u?.avatar ? <img src={u.avatar} alt="" className="w-24 h-24 rounded-2xl object-cover" /> : u?.name?.charAt(0)}
          </div>
          <h2 className="text-xl font-bold text-gray-900">{u?.name}</h2>
          <p className="text-gray-500 text-sm">{u?.email}</p>
          <div className="mt-3 flex justify-center">
            <span className="font-mono text-xs bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-100">{student.studentId}</span>
          </div>
          <div className="mt-4 text-left space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-600"><MdPhone className="text-gray-400" />{u?.phone || 'Not provided'}</div>
            <div className="flex items-center gap-2 text-sm text-gray-600"><MdEmail className="text-gray-400" />{u?.email}</div>
            <div className="flex items-center gap-2 text-sm text-gray-600"><MdBed className="text-gray-400" />{allocation?.room?.roomNumber ? `Room ${allocation.room.roomNumber}` : 'Not allocated'}</div>
          </div>
          <div className="mt-4"><StatusBadge status={student.status} /></div>
        </div>

        {/* Academic & Personal */}
        <div className="card">
          <h3 className="section-title">Academic Details</h3>
          <Row label="Course" value={student.course} />
          <Row label="Department" value={student.department} />
          <Row label="Year" value={`Year ${student.year}`} />
          <Row label="Roll Number" value={student.rollNumber} />
          <Row label="Blood Group" value={student.bloodGroup} />
          <Row label="Gender" value={student.gender} />
          <Row label="Date of Birth" value={student.dateOfBirth ? format(new Date(student.dateOfBirth), 'dd MMM yyyy') : '—'} />
          <Row label="Admission Date" value={student.admissionDate ? format(new Date(student.admissionDate), 'dd MMM yyyy') : '—'} />
        </div>

        {/* Contact Info */}
        <div className="card">
          <h3 className="section-title">Contact & Family</h3>
          <Row label="Parent Name" value={student.parentName} />
          <Row label="Parent Phone" value={student.parentPhone} />
          <Row label="Parent Email" value={student.parentEmail} />
          <Row label="Emergency Contact" value={student.emergencyContact} />
          {student.address?.city && (
            <>
              <div className="pt-3 mt-2 border-t border-gray-100">
                <p className="text-xs text-gray-400 font-medium mb-2">ADDRESS</p>
                <p className="text-sm text-gray-700">
                  {[student.address.street, student.address.city, student.address.state, student.address.pincode].filter(Boolean).join(', ')}
                </p>
              </div>
            </>
          )}

          {allocation && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Room Allocation</h3>
              <Row label="Room" value={allocation.room?.roomNumber} />
              <Row label="Block" value={`Block ${allocation.room?.block}`} />
              <Row label="Type" value={allocation.room?.type} />
              <Row label="Allocated On" value={allocation.allocationDate ? format(new Date(allocation.allocationDate), 'dd MMM yyyy') : '—'} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
