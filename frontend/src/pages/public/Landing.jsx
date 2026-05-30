import { Link } from 'react-router-dom'
import { MdMeetingRoom, MdPeople, MdPayment, MdAssignment, MdEventNote, MdNotifications, MdArrowForward, MdCheck } from 'react-icons/md'

const features = [
  { icon: MdPeople, title: 'Student Management', desc: 'Complete student profiles, admission records, and emergency contacts in one place.', color: 'bg-blue-50 text-blue-600' },
  { icon: MdMeetingRoom, title: 'Room Allocation', desc: 'Smart room management with real-time vacancy tracking and allocation control.', color: 'bg-emerald-50 text-emerald-600' },
  { icon: MdPayment, title: 'Fee Management', desc: 'Automated fee collection, receipts, payment history, and overdue tracking.', color: 'bg-purple-50 text-purple-600' },
  { icon: MdAssignment, title: 'Complaint System', desc: 'Structured complaint submission with status tracking and resolution workflow.', color: 'bg-amber-50 text-amber-600' },
  { icon: MdEventNote, title: 'Attendance Tracking', desc: 'Daily attendance marking with monthly reports and percentage analytics.', color: 'bg-red-50 text-red-600' },
  { icon: MdNotifications, title: 'Notifications', desc: 'Real-time announcements and reminders for students, wardens, and admins.', color: 'bg-indigo-50 text-indigo-600' },
]

const stats = [
  { value: '500+', label: 'Students Managed' },
  { value: '200+', label: 'Rooms Tracked' },
  { value: '99.9%', label: 'Uptime' },
  { value: '24/7', label: 'Support' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center">
              <MdMeetingRoom className="text-white text-base" />
            </div>
            <span className="font-bold text-gray-900 text-lg">HostelMS</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-gray-600">
            <Link to="/about" className="hover:text-primary-600 transition-colors">About</Link>
            <Link to="/contact" className="hover:text-primary-600 transition-colors">Contact</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-primary-600 px-4 py-2 rounded-xl hover:bg-gray-50 transition-all">Sign In</Link>
            <Link to="/register" className="text-sm font-medium bg-primary-600 text-white px-4 py-2 rounded-xl hover:bg-primary-700 transition-all">Register</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 bg-gradient-to-br from-primary-50 via-white to-purple-50 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary-100/40 via-transparent to-transparent" />
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-primary-100">
            <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
            Modern Hostel Management Platform
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight">
            Manage Your Hostel
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-purple-600"> Smarter</span>
          </h1>
          <p className="text-xl text-gray-500 mt-6 max-w-2xl mx-auto leading-relaxed">
            A complete digital solution for hostel administration — automate room allocations, fee collection, complaint handling, and attendance tracking.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
            <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-primary-600 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 text-base">
              Get Started Free <MdArrowForward />
            </Link>
            <Link to="/login" className="inline-flex items-center justify-center gap-2 bg-white text-gray-700 px-8 py-3.5 rounded-xl font-semibold hover:bg-gray-50 transition-all border border-gray-200 text-base">
              Sign In to Dashboard
            </Link>
          </div>


        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-primary-600">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="text-3xl font-extrabold text-white">{value}</div>
              <div className="text-primary-200 text-sm mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900">Everything You Need</h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">Comprehensive tools for admins, wardens, and students — all in one platform.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="p-6 bg-white rounded-2xl border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
                <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center mb-4`}>
                  <Icon className="text-2xl" />
                </div>
                <h3 className="font-semibold text-gray-900 text-base">{title}</h3>
                <p className="text-gray-500 text-sm mt-2 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900">Built for Every Role</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { role: 'Admin', color: 'from-blue-600 to-blue-700', features: ['Full system access', 'Student & room management', 'Fee collection & reports', 'Analytics dashboard'] },
              { role: 'Warden', color: 'from-purple-600 to-purple-700', features: ['Room allocation control', 'Attendance tracking', 'Complaint resolution', 'Student monitoring'] },
              { role: 'Student', color: 'from-emerald-600 to-emerald-700', features: ['View room details', 'Pay hostel fees', 'Submit complaints', 'Track attendance'] },
            ].map(({ role, color, features }) => (
              <div key={role} className={`bg-gradient-to-br ${color} rounded-2xl p-6 text-white`}>
                <h3 className="text-xl font-bold mb-4">{role}</h3>
                <ul className="space-y-2">
                  {features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-white/90">
                      <MdCheck className="text-base flex-shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-gradient-to-br from-primary-600 to-primary-800 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-white">Ready to get started?</h2>
          <p className="text-primary-200 mt-4">Join thousands of institutions modernizing their hostel operations.</p>
          <div className="flex gap-4 justify-center mt-8">
            <Link to="/register" className="bg-white text-primary-700 px-8 py-3 rounded-xl font-semibold hover:bg-primary-50 transition-all">
              Create Account
            </Link>
            <Link to="/login" className="border border-white/30 text-white px-8 py-3 rounded-xl font-semibold hover:bg-white/10 transition-all">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-gray-900 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-6 h-6 bg-primary-500 rounded-lg flex items-center justify-center">
            <MdMeetingRoom className="text-white text-xs" />
          </div>
          <span className="font-bold text-white">HostelMS</span>
        </div>
        <p className="text-gray-500 text-sm">© {new Date().getFullYear()} HostelMS. Built with MERN Stack.</p>
      </footer>
    </div>
  )
}
