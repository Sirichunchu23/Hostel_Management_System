import { useState, useEffect } from 'react'
import { dashboardAPI } from '../../services/api'
import { StatCard, PageLoader } from '../../components/common'
import { MdPeople, MdMeetingRoom, MdPayment, MdReport, MdEventNote, MdCheckCircle } from 'react-icons/md'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area
} from 'recharts'

const COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#f97316']
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardAPI.admin().then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />
  if (!data) return <div className="text-center text-gray-500 py-20">Failed to load dashboard</div>

  const { stats, charts } = data

  const feeChartData = charts.feeStats.map(f => ({
    month: MONTHS[f._id.month - 1],
    amount: f.total,
    count: f.count
  }))

  const pieData = charts.complaintByCategory.map(c => ({ name: c._id, value: c.count }))
  const blockData = charts.roomByBlock.map(b => ({
    block: `Block ${b._id}`,
    capacity: b.totalCapacity,
    occupied: b.occupied,
    vacant: b.totalCapacity - b.occupied
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of hostel operations and statistics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Students" value={stats.totalStudents} icon={MdPeople} color="blue" subtitle={`${stats.activeStudents} active`} />
        <StatCard title="Available Rooms" value={stats.availableRooms} icon={MdMeetingRoom} color="green" subtitle={`of ${stats.totalRooms} total`} />
        <StatCard title="Pending Complaints" value={stats.pendingComplaints} icon={MdReport} color="amber" subtitle={`${stats.resolvedComplaints} resolved`} />
        <StatCard title="Pending Fees" value={stats.pendingFees} icon={MdPayment} color="red" subtitle="unpaid records" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Occupied Rooms" value={stats.occupiedRooms} icon={MdMeetingRoom} color="purple" />
        <StatCard title="Today Present" value={stats.todayPresent} icon={MdEventNote} color="green" />
        <StatCard title="Today Absent" value={stats.todayAbsent} icon={MdEventNote} color="red" />
        <StatCard title="Resolved Complaints" value={stats.resolvedComplaints} icon={MdCheckCircle} color="green" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Fee Collection Chart */}
        <div className="card">
          <h3 className="section-title">Monthly Fee Collection</h3>
          {feeChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={feeChartData}>
                <defs>
                  <linearGradient id="feeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${v/1000}k`} />
                <Tooltip formatter={v => [`₹${v.toLocaleString()}`, 'Amount']} />
                <Area type="monotone" dataKey="amount" stroke="#3b82f6" fill="url(#feeGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-gray-400 text-sm">No fee data available</div>
          )}
        </div>

        {/* Complaint Categories */}
        <div className="card">
          <h3 className="section-title">Complaints by Category</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                  dataKey="value" nameKey="name" paddingAngle={3}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-gray-400 text-sm">No complaint data</div>
          )}
        </div>
      </div>

      {/* Room Occupancy by Block */}
      {blockData.length > 0 && (
        <div className="card">
          <h3 className="section-title">Room Occupancy by Block</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={blockData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="block" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend iconType="circle" iconSize={8} />
              <Bar dataKey="capacity" fill="#e2e8f0" name="Total Capacity" radius={[4,4,0,0]} />
              <Bar dataKey="occupied" fill="#3b82f6" name="Occupied" radius={[4,4,0,0]} />
              <Bar dataKey="vacant" fill="#10b981" name="Vacant" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
