import { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  MdDashboard, MdPeople, MdMeetingRoom, MdPayment, MdReport,
  MdNotifications, MdSettings, MdLogout, MdMenu, MdClose,
  MdPerson, MdBed, MdAssignment, MdEventNote, MdBarChart, MdSecurity
} from 'react-icons/md'
import NotificationBell from '../components/common/NotificationBell'

const navConfig = {
  admin: [
    { path: '/admin/dashboard', icon: MdDashboard, label: 'Dashboard' },
    { path: '/admin/students', icon: MdPeople, label: 'Students' },
    { path: '/admin/rooms', icon: MdMeetingRoom, label: 'Rooms' },
    { path: '/admin/fees', icon: MdPayment, label: 'Fees' },
    { path: '/admin/complaints', icon: MdReport, label: 'Complaints' },
    { path: '/admin/notifications', icon: MdNotifications, label: 'Notifications' },
    { path: '/admin/wardens', icon: MdSecurity, label: 'Wardens' },
    { path: '/admin/reports', icon: MdBarChart, label: 'Reports' },
    { path: '/admin/profile', icon: MdPerson, label: 'Profile' },
  ],
  student: [
    { path: '/student/dashboard', icon: MdDashboard, label: 'Dashboard' },
    { path: '/student/profile', icon: MdPerson, label: 'My Profile' },
    { path: '/student/room', icon: MdBed, label: 'My Room' },
    { path: '/student/fees', icon: MdPayment, label: 'Fees' },
    { path: '/student/attendance', icon: MdEventNote, label: 'Attendance' },
    { path: '/student/complaints', icon: MdAssignment, label: 'Complaints' },
    { path: '/student/notifications', icon: MdNotifications, label: 'Notifications' },
  ],
  warden: [
    { path: '/warden/dashboard', icon: MdDashboard, label: 'Dashboard' },
    { path: '/warden/rooms', icon: MdMeetingRoom, label: 'Rooms' },
    { path: '/warden/attendance', icon: MdEventNote, label: 'Attendance' },
    { path: '/warden/complaints', icon: MdReport, label: 'Complaints' },
    { path: '/warden/profile', icon: MdPerson, label: 'Profile' },
  ],
}

const roleColors = {
  admin: 'from-primary-700 to-primary-900',
  warden: 'from-purple-700 to-purple-900',
  student: 'from-emerald-700 to-emerald-900',
}

const roleLabels = { admin: 'Administrator', warden: 'Warden', student: 'Student' }

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems = navConfig[user?.role] || []
  const gradient = roleColors[user?.role] || roleColors.student

  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`bg-gradient-to-br ${gradient} p-5 flex items-center gap-3`}>
        <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
          <MdMeetingRoom className="text-white text-xl" />
        </div>
        {(sidebarOpen || mobileOpen) && (
          <div>
            <h1 className="text-white font-bold text-base leading-tight">HostelMS</h1>
            <p className="text-white/60 text-xs">{roleLabels[user?.role]}</p>
          </div>
        )}
      </div>

      {/* User Info */}
      {(sidebarOpen || mobileOpen) && (
        <div className="px-4 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-semibold text-sm flex-shrink-0`}>
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
              ) : (
                user?.name?.charAt(0).toUpperCase()
              )}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-gray-800 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink key={path} to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
              ${isActive
                ? `bg-gradient-to-r ${gradient} text-white shadow-sm`
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            <Icon className="text-lg flex-shrink-0" />
            {(sidebarOpen || mobileOpen) && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-gray-100">
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 w-full transition-all duration-200"
        >
          <MdLogout className="text-lg flex-shrink-0" />
          {(sidebarOpen || mobileOpen) && <span>Logout</span>}
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col bg-white border-r border-gray-100 sidebar-transition flex-shrink-0 ${sidebarOpen ? 'w-64' : 'w-16'}`}>
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 bg-white flex flex-col shadow-xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <header className="bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile menu toggle */}
            <button onClick={() => setMobileOpen(true)} className="md:hidden p-2 rounded-xl hover:bg-gray-100 text-gray-600">
              <MdMenu className="text-xl" />
            </button>
            {/* Desktop sidebar toggle */}
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hidden md:flex p-2 rounded-xl hover:bg-gray-100 text-gray-600">
              <MdMenu className="text-xl" />
            </button>
            <div>
              <h2 className="text-sm font-semibold text-gray-800 capitalize">
                {location.pathname.split('/').pop().replace(/-/g, ' ') || 'Dashboard'}
              </h2>
              <p className="text-xs text-gray-400 hidden sm:block">
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-xs font-bold`}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-7xl mx-auto animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
