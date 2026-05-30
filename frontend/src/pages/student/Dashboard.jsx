import { useState, useEffect } from 'react'
import { dashboardAPI } from '../../services/api'
import { StatCard, PageLoader, StatusBadge } from '../../components/common'
import { MdBed, MdPayment, MdEventNote, MdAssignment, MdNotifications, MdPerson } from 'react-icons/md'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts'

export default function StudentDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardAPI.student().then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />
  if (!data) return <div className="text-center text-gray-500 py-20">Failed to load dashboard</div>

  const { student, allocation, pendingFees, recentComplaints, attendance } = data
  const attendanceData = [{ name: 'Attendance', value: attendance.percentage, fill: '#10b981' }]

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-2xl font-bold flex-shrink-0">
            {student?.user?.avatar
              ? <img src={student.user.avatar} alt="" className="w-14 h-14 rounded-2xl object-cover" />
              : student?.user?.name?.charAt(0)
            }
          </div>
          <div>
            <p className="text-emerald-200 text-sm">Welcome back,</p>
            <h1 className="text-xl font-bold">{student?.user?.name}</h1>
            <p className="text-emerald-200 text-sm">{student?.course} · {student?.department} · Year {student?.year}</p>
          </div>
          <div className="ml-auto hidden sm:block text-right">
            <p className="text-emerald-200 text-xs">Student ID</p>
            <p className="text-white font-mono font-bold">{student?.studentId}</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="My Room" value={allocation?.room?.roomNumber || 'Not Assigned'} icon={MdBed} color="blue" subtitle={allocation ? `Block ${allocation.room?.block}` : 'Contact admin'} />
        <StatCard title="Pending Fees" value={pendingFees.length} icon={MdPayment} color={pendingFees.length > 0 ? 'red' : 'green'} subtitle={pendingFees.length > 0 ? 'Dues pending' : 'All clear!'} />
        <StatCard title="Attendance" value={`${attendance.percentage}%`} icon={MdEventNote} color={attendance.percentage >= 75 ? 'green' : 'amber'} subtitle={`${attendance.records.length} days tracked`} />
        <StatCard title="Complaints" value={recentComplaints.length} icon={MdAssignment} color="purple" subtitle="submitted" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Attendance Gauge */}
        <div className="card flex flex-col items-center">
          <h3 className="section-title w-full">Attendance Overview</h3>
          <div className="relative w-40 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" barSize={12} data={attendanceData} startAngle={90} endAngle={-270}>
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar dataKey="value" cornerRadius={6} background={{ fill: '#f0fdf4' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-gray-900">{attendance.percentage}%</span>
              <span className="text-xs text-gray-500">Attendance</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4 w-full">
            <div className="bg-emerald-50 rounded-xl p-3 text-center">
              <div className="text-xl font-bold text-emerald-600">{attendance.records.filter(a => a.status === 'present').length}</div>
              <div className="text-xs text-gray-500">Present</div>
            </div>
            <div className="bg-red-50 rounded-xl p-3 text-center">
              <div className="text-xl font-bold text-red-500">{attendance.records.filter(a => a.status === 'absent').length}</div>
              <div className="text-xs text-gray-500">Absent</div>
            </div>
          </div>
          {attendance.percentage < 75 && (
            <div className="mt-3 w-full bg-amber-50 border border-amber-200 rounded-xl p-3 text-center">
              <p className="text-xs text-amber-700 font-medium">⚠️ Attendance below 75% threshold</p>
            </div>
          )}
        </div>

        {/* Room Info */}
        <div className="card">
          <h3 className="section-title">My Room</h3>
          {allocation ? (
            <div className="space-y-3">
              <div className="bg-blue-50 rounded-xl p-4 text-center">
                <div className="text-3xl font-extrabold text-blue-700">{allocation.room?.roomNumber}</div>
                <div className="text-blue-500 text-sm">Block {allocation.room?.block} · Floor {allocation.room?.floor}</div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-gray-50 rounded-xl p-3">
                  <div className="text-xs text-gray-500">Type</div>
                  <div className="font-semibold text-gray-800">{allocation.room?.type}</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <div className="text-xs text-gray-500">Capacity</div>
                  <div className="font-semibold text-gray-800">{allocation.room?.capacity}</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <div className="text-xs text-gray-500">Monthly Rent</div>
                  <div className="font-semibold text-gray-800">₹{allocation.room?.pricePerMonth?.toLocaleString()}</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <div className="text-xs text-gray-500">Since</div>
                  <div className="font-semibold text-gray-800">{format(new Date(allocation.allocationDate), 'dd MMM yy')}</div>
                </div>
              </div>
              {allocation.room?.amenities?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {allocation.room.amenities.map(a => <span key={a} className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{a}</span>)}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <MdBed className="text-4xl mx-auto mb-2 opacity-30" />
              <p className="text-sm">No room assigned yet</p>
              <p className="text-xs mt-1">Contact admin for room allocation</p>
            </div>
          )}
        </div>

        {/* Pending Fees */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title mb-0">Pending Fees</h3>
            <Link to="/student/fees" className="text-xs text-primary-600 hover:underline">View all →</Link>
          </div>
          {pendingFees.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <MdPayment className="text-4xl mx-auto mb-2 opacity-30" />
              <p className="text-sm font-medium text-emerald-600">All fees paid! 🎉</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingFees.map(f => (
                <div key={f._id} className="bg-amber-50 border border-amber-100 rounded-xl p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">₹{f.amount?.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">Due: {f.dueDate ? format(new Date(f.dueDate), 'dd MMM yyyy') : '—'}</p>
                    </div>
                    <StatusBadge status={f.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Complaints */}
      {recentComplaints.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title mb-0">Recent Complaints</h3>
            <Link to="/student/complaints" className="text-xs text-primary-600 hover:underline">View all →</Link>
          </div>
          <div className="space-y-2">
            {recentComplaints.slice(0, 3).map(c => (
              <div key={c._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">{c.title}</p>
                  <p className="text-xs text-gray-400">{c.category} · {format(new Date(c.createdAt), 'dd MMM yyyy')}</p>
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
