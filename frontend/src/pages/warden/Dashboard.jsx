import { useState, useEffect } from 'react'
import { dashboardAPI } from '../../services/api'
import { StatCard, PageLoader, StatusBadge } from '../../components/common'
import { MdMeetingRoom, MdReport, MdPeople, MdEventNote } from 'react-icons/md'
import { formatDistanceToNow } from 'date-fns'

export default function WardenDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardAPI.warden().then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />
  if (!data) return <div className="text-center text-gray-500 py-20">Failed to load</div>

  const { stats, recentComplaints } = data

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-purple-600 to-purple-900 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold">Warden Dashboard</h1>
        <p className="text-purple-200 mt-1">Monitor hostel activities and manage student welfare</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Rooms" value={stats.totalRooms} icon={MdMeetingRoom} color="blue" />
        <StatCard title="Available Rooms" value={stats.availableRooms} icon={MdMeetingRoom} color="green" />
        <StatCard title="Pending Complaints" value={stats.pendingComplaints} icon={MdReport} color="amber" />
        <StatCard title="Today Present" value={stats.todayPresent} icon={MdEventNote} color="purple" />
      </div>

      <div className="card">
        <h3 className="section-title">Pending Complaints</h3>
        {recentComplaints.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <MdReport className="text-4xl mx-auto mb-2 opacity-30" />
            <p className="text-sm">No pending complaints</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentComplaints.map(c => (
              <div key={c._id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-sm text-gray-800">{c.title}</p>
                    <span className="text-xs bg-gray-200 px-2 py-0.5 rounded-full">{c.category}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{c.student?.user?.name} · {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</p>
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
