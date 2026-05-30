import { useState, useEffect } from 'react'
import { dashboardAPI, feeAPI, attendanceAPI } from '../../services/api'
import { PageLoader, StatCard } from '../../components/common'
import { MdBarChart, MdPeople, MdPayment, MdMeetingRoom, MdReport } from 'react-icons/md'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts'

const COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#f97316']
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function Reports() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardAPI.admin()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />
  if (!data) return <div className="text-center text-gray-500 py-20">Failed to load report data</div>

  const { stats, charts } = data

  const feeChartData = charts.feeStats.map(f => ({
    month: MONTHS[f._id.month - 1],
    amount: f.total,
    count: f.count
  }))

  const pieData = charts.complaintByCategory.map(c => ({ name: c._id, value: c.count }))

  const roomBlockData = charts.roomByBlock.map(b => ({
    block: `Block ${b._id}`,
    capacity: b.totalCapacity,
    occupied: b.occupied,
    occupancy: b.totalCapacity > 0 ? Math.round((b.occupied / b.totalCapacity) * 100) : 0
  }))

  const occupancyRate = stats.totalRooms > 0 ? Math.round((stats.occupiedRooms / stats.totalRooms) * 100) : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Reports & Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Comprehensive overview of hostel operations</p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Occupancy Rate" value={`${occupancyRate}%`} icon={MdMeetingRoom} color="blue" subtitle={`${stats.occupiedRooms}/${stats.totalRooms} rooms`} />
        <StatCard title="Active Students" value={stats.activeStudents} icon={MdPeople} color="green" subtitle={`of ${stats.totalStudents} total`} />
        <StatCard title="Pending Fees" value={stats.pendingFees} icon={MdPayment} color="amber" subtitle="unpaid records" />
        <StatCard title="Open Complaints" value={stats.pendingComplaints} icon={MdReport} color="red" subtitle={`${stats.resolvedComplaints} resolved`} />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Fee Collection Trend */}
        <div className="card">
          <h3 className="section-title">Fee Collection Trend (Last 6 Months)</h3>
          {feeChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={feeChartData}>
                <defs>
                  <linearGradient id="colorFee" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={v => [`₹${Number(v).toLocaleString()}`, 'Amount Collected']} />
                <Area type="monotone" dataKey="amount" stroke="#3b82f6" fill="url(#colorFee)" strokeWidth={2} dot={{ r: 4, fill: '#3b82f6' }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-gray-400 text-sm">No payment data yet</div>
          )}
        </div>

        {/* Complaint Breakdown */}
        <div className="card">
          <h3 className="section-title">Complaint Categories</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="45%" innerRadius={60} outerRadius={95}
                  dataKey="value" nameKey="name" paddingAngle={3} label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}
                  labelLine={false}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-gray-400 text-sm">No complaints data</div>
          )}
        </div>
      </div>

      {/* Room Block Occupancy */}
      {roomBlockData.length > 0 && (
        <div className="card">
          <h3 className="section-title">Room Occupancy by Block</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={roomBlockData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="block" tick={{ fontSize: 12 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
              <YAxis yAxisId="right" orientation="right" tickFormatter={v => `${v}%`} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend iconType="circle" iconSize={8} />
              <Bar yAxisId="left" dataKey="capacity" name="Total Capacity" fill="#e2e8f0" radius={[4,4,0,0]} />
              <Bar yAxisId="left" dataKey="occupied" name="Occupied" fill="#3b82f6" radius={[4,4,0,0]} />
              <Bar yAxisId="right" dataKey="occupancy" name="Occupancy %" fill="#10b981" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Attendance Overview */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="card text-center">
          <div className="text-4xl font-extrabold text-emerald-600">{stats.todayPresent}</div>
          <div className="text-gray-500 text-sm mt-1">Students Present Today</div>
          <div className="mt-3 bg-emerald-50 rounded-xl p-3">
            <div className="text-xs text-emerald-600 font-medium">Attendance Rate</div>
            <div className="text-2xl font-bold text-emerald-700 mt-1">
              {stats.activeStudents > 0 ? Math.round((stats.todayPresent / stats.activeStudents) * 100) : 0}%
            </div>
          </div>
        </div>
        <div className="card text-center">
          <div className="text-4xl font-extrabold text-red-500">{stats.todayAbsent}</div>
          <div className="text-gray-500 text-sm mt-1">Students Absent Today</div>
          <div className="mt-3 bg-red-50 rounded-xl p-3">
            <div className="text-xs text-red-500 font-medium">Absence Rate</div>
            <div className="text-2xl font-bold text-red-600 mt-1">
              {stats.activeStudents > 0 ? Math.round((stats.todayAbsent / stats.activeStudents) * 100) : 0}%
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
