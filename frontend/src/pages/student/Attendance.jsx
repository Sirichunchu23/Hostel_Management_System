import { useState, useEffect } from 'react'
import { attendanceAPI } from '../../services/api'
import { PageLoader, StatusBadge, EmptyState } from '../../components/common'
import { MdEventNote } from 'react-icons/md'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns'

export default function StudentAttendance() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())
  const [stats, setStats] = useState({ present: 0, absent: 0, late: 0, leave: 0 })

  useEffect(() => {
    setLoading(true)
    attendanceAPI.getAll({ month, year }).then(r => {
      setRecords(r.data.records)
      const r2 = r.data.records
      setStats({
        present: r2.filter(a => a.status === 'present').length,
        absent: r2.filter(a => a.status === 'absent').length,
        late: r2.filter(a => a.status === 'late').length,
        leave: r2.filter(a => a.status === 'leave').length,
      })
    }).catch(() => {}).finally(() => setLoading(false))
  }, [month, year])

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const percentage = (stats.present + stats.late) > 0 && (stats.present + stats.absent + stats.late + stats.leave) > 0
    ? Math.round(((stats.present + stats.late) / (stats.present + stats.absent + stats.late + stats.leave)) * 100) : 0

  const STATUS_COLOR = {
    present: 'bg-emerald-500',
    absent: 'bg-red-400',
    late: 'bg-amber-400',
    leave: 'bg-blue-400',
  }

  // Calendar days for current month
  const daysInMonth = eachDayOfInterval({ start: startOfMonth(new Date(year, month - 1)), end: endOfMonth(new Date(year, month - 1)) })

  const getStatus = (day) => records.find(r => isSameDay(new Date(r.date), day))?.status

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-title">My Attendance</h1>
        <div className="flex gap-2">
          <select value={month} onChange={e => setMonth(Number(e.target.value))} className="input w-auto text-sm">
            {MONTHS.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
          </select>
          <select value={year} onChange={e => setYear(Number(e.target.value))} className="input w-auto text-sm">
            {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[['Present', stats.present, 'bg-emerald-50 border-emerald-100 text-emerald-700'],
          ['Absent', stats.absent, 'bg-red-50 border-red-100 text-red-600'],
          ['Late', stats.late, 'bg-amber-50 border-amber-100 text-amber-600'],
          ['Leave', stats.leave, 'bg-blue-50 border-blue-100 text-blue-600']].map(([l, v, cls]) => (
          <div key={l} className={`rounded-xl p-4 border text-center ${cls}`}>
            <div className="text-2xl font-extrabold">{v}</div>
            <div className="text-xs font-medium mt-1">{l}</div>
          </div>
        ))}
      </div>

      {/* Attendance % bar */}
      <div className="card">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-gray-700">Attendance Percentage</span>
          <span className={`text-sm font-bold ${percentage >= 75 ? 'text-emerald-600' : 'text-red-500'}`}>{percentage}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3">
          <div className={`h-3 rounded-full transition-all duration-500 ${percentage >= 75 ? 'bg-emerald-500' : 'bg-red-400'}`} style={{ width: `${percentage}%` }} />
        </div>
        {percentage < 75 && <p className="text-xs text-red-500 mt-2 font-medium">⚠️ Attendance is below the required 75% threshold</p>}
      </div>

      {/* Calendar View */}
      {loading ? <PageLoader /> : (
        <div className="card">
          <h3 className="section-title">Calendar View — {MONTHS[month-1]} {year}</h3>
          <div className="grid grid-cols-7 gap-1">
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
              <div key={d} className="text-center text-xs text-gray-400 font-semibold py-1">{d}</div>
            ))}
            {/* Empty cells for day offset */}
            {Array.from({ length: daysInMonth[0].getDay() }).map((_, i) => <div key={`e${i}`} />)}
            {daysInMonth.map(day => {
              const status = getStatus(day)
              const isToday = isSameDay(day, new Date())
              return (
                <div key={day.toISOString()} className={`aspect-square rounded-lg flex flex-col items-center justify-center text-xs font-medium transition-all
                  ${status ? `${STATUS_COLOR[status]} text-white` : 'bg-gray-50 text-gray-600'}
                  ${isToday ? 'ring-2 ring-primary-400' : ''}`}>
                  {format(day, 'd')}
                  {status && <div className="text-xs opacity-75 capitalize">{status.charAt(0).toUpperCase()}</div>}
                </div>
              )
            })}
          </div>
          {/* Legend */}
          <div className="flex gap-4 mt-4 flex-wrap">
            {[['Present','bg-emerald-500'],['Absent','bg-red-400'],['Late','bg-amber-400'],['Leave','bg-blue-400']].map(([l, c]) => (
              <div key={l} className="flex items-center gap-1.5 text-xs text-gray-600">
                <div className={`w-3 h-3 rounded-full ${c}`} />{l}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
