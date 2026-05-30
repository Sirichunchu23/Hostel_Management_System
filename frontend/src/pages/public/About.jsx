import { Link } from 'react-router-dom'
import { MdMeetingRoom, MdArrowBack } from 'react-icons/md'

export default function About() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full text-center">
        <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <MdMeetingRoom className="text-white text-3xl" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900">About HostelMS</h1>
        <p className="text-gray-500 mt-4 text-lg leading-relaxed">
          HostelMS is a modern full-stack hostel management platform built with the MERN stack. It provides a centralized system for managing students, rooms, fees, complaints, and attendance with role-based access for admins, wardens, and students.
        </p>
        <div className="grid grid-cols-3 gap-4 mt-10">
          {[['MERN Stack','MongoDB, Express, React, Node'],['JWT Auth','Secure role-based access'],['Real-time','Socket.io notifications']].map(([t,d])=>(
            <div key={t} className="bg-white p-4 rounded-xl border border-gray-100">
              <div className="font-semibold text-gray-800 text-sm">{t}</div>
              <div className="text-gray-500 text-xs mt-1">{d}</div>
            </div>
          ))}
        </div>
        <Link to="/" className="inline-flex items-center gap-2 mt-8 text-primary-600 hover:text-primary-700 font-medium">
          <MdArrowBack /> Back to Home
        </Link>
      </div>
    </div>
  )
}
