import { Link } from 'react-router-dom'
import { MdArrowBack } from 'react-icons/md'

export default function Contact() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="max-w-md w-full">
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">Contact Us</h1>
        <p className="text-gray-500 text-center mb-8">Have questions? We would love to hear from you.</p>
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
