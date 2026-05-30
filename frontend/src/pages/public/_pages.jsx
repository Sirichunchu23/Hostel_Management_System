// About.jsx
import { Link } from 'react-router-dom'
import { MdMeetingRoom, MdArrowBack } from 'react-icons/md'

export function About() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full text-center">
        <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <MdMeetingRoom className="text-white text-3xl" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900">About HostelMS</h1>
        <p className="text-gray-500 mt-4 text-lg leading-relaxed">
          HostelMS is a modern, full-stack hostel management platform built with the MERN stack. It provides a centralized system for managing students, rooms, fees, complaints, and attendance with role-based access for admins, wardens, and students.
        </p>
        <div className="grid grid-cols-3 gap-4 mt-10">
          {[['MERN Stack', 'MongoDB, Express, React, Node'], ['JWT Auth', 'Secure role-based access'], ['Real-time', 'Socket.io notifications']].map(([title, desc]) => (
            <div key={title} className="bg-white p-4 rounded-xl border border-gray-100">
              <div className="font-semibold text-gray-800 text-sm">{title}</div>
              <div className="text-gray-500 text-xs mt-1">{desc}</div>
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

export function Contact() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="max-w-md w-full">
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">Contact Us</h1>
        <p className="text-gray-500 text-center mb-8">Have questions? We'd love to hear from you.</p>
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
          <div><label className="label">Name</label><input className="input" placeholder="Your name" /></div>
          <div><label className="label">Email</label><input className="input" type="email" placeholder="your@email.com" /></div>
          <div><label className="label">Message</label><textarea className="input" rows={4} placeholder="Your message..." /></div>
          <button className="btn-primary w-full justify-center">Send Message</button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-4">
          <Link to="/" className="hover:text-primary-600">← Back to Home</Link>
        </p>
      </div>
    </div>
  )
}

export function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center text-center p-8">
      <div>
        <div className="text-9xl font-extrabold text-gray-200">404</div>
        <h1 className="text-2xl font-bold text-gray-800 mt-4">Page Not Found</h1>
        <p className="text-gray-500 mt-2">The page you're looking for doesn't exist.</p>
        <Link to="/" className="inline-flex items-center gap-2 mt-6 bg-primary-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-primary-700 transition-all">
          <MdArrowBack /> Go Home
        </Link>
      </div>
    </div>
  )
}

import { Link } from 'react-router-dom'
export default About
