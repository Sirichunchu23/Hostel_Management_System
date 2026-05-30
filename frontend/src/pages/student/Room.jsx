import { useState, useEffect } from 'react'
import { studentAPI } from '../../services/api'
import { PageLoader, StatusBadge } from '../../components/common'
import { MdBed, MdPeople, MdWifi, MdAcUnit } from 'react-icons/md'
import { format } from 'date-fns'

export default function StudentRoom() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    studentAPI.getMe().then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  const { allocation } = data || {}

  if (!allocation) {
    return (
      <div className="space-y-5">
        <h1 className="page-title">My Room</h1>
        <div className="card text-center py-16">
          <MdBed className="text-6xl text-gray-200 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">No Room Allocated</h2>
          <p className="text-gray-400 text-sm mt-2">Please contact the warden or admin to get a room allocated.</p>
        </div>
      </div>
    )
  }

  const room = allocation.room

  return (
    <div className="space-y-5">
      <h1 className="page-title">My Room</h1>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Main Room Card */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white">
          <p className="text-blue-200 text-sm mb-1">Allocated Room</p>
          <h2 className="text-5xl font-extrabold">{room.roomNumber}</h2>
          <p className="text-blue-200 mt-2">Block {room.block} · Floor {room.floor}</p>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {[['Type', room.type], ['Capacity', room.capacity], ['Rent', `₹${room.pricePerMonth?.toLocaleString()}`]].map(([l, v]) => (
              <div key={l} className="bg-white/10 rounded-xl p-3 text-center">
                <div className="text-xs text-blue-200">{l}</div>
                <div className="text-base font-bold mt-0.5">{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Allocation Details */}
        <div className="card">
          <h3 className="section-title">Allocation Details</h3>
          <div className="space-y-3">
            {[
              ['Allocation Date', format(new Date(allocation.allocationDate), 'dd MMMM yyyy')],
              ['Status', null],
              ['Remarks', allocation.remarks || 'No remarks'],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-500">{label}</span>
                {label === 'Status' ? <StatusBadge status={allocation.status} /> : <span className="text-sm font-semibold text-gray-800">{value}</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Amenities */}
      {room.amenities?.length > 0 && (
        <div className="card">
          <h3 className="section-title">Room Amenities</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {room.amenities.map(a => (
              <div key={a} className="flex items-center gap-2 bg-blue-50 rounded-xl p-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  {a.toLowerCase().includes('wifi') ? <MdWifi className="text-blue-600" /> :
                   a.toLowerCase().includes('ac') ? <MdAcUnit className="text-blue-600" /> :
                   <MdBed className="text-blue-600" />}
                </div>
                <span className="text-sm text-gray-700 font-medium">{a}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Room Rules */}
      <div className="card">
        <h3 className="section-title">Hostel Rules & Guidelines</h3>
        <ul className="space-y-2 text-sm text-gray-600">
          {[
            'Hostel gates close at 10:00 PM. Entry after curfew requires written permission.',
            'Maintain cleanliness in rooms and common areas at all times.',
            'Ragging in any form is strictly prohibited and punishable.',
            'Visitors are allowed only in designated areas during visiting hours (4 PM–7 PM).',
            'Report any maintenance issues promptly through the complaint system.',
            'Electricity and water should not be wasted. Turn off when not in use.',
            'Damage to hostel property will be charged to the student.',
          ].map((rule, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{i+1}</span>
              {rule}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
