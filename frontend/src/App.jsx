import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'

// Layouts
import DashboardLayout from './layouts/DashboardLayout'

// Public Pages
import Landing from './pages/public/Landing'
import Login from './pages/public/Login'
import Register from './pages/public/Register'
import About from './pages/public/About'
import Contact from './pages/public/Contact'

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard'
import ManageStudents from './pages/admin/ManageStudents'
import ManageRooms from './pages/admin/ManageRooms'
import ManageComplaints from './pages/admin/ManageComplaints'
import ManageFees from './pages/admin/ManageFees'
import Reports from './pages/admin/Reports'
import ManageNotifications from './pages/admin/ManageNotifications'
import ManageWardens from './pages/admin/ManageWardens'

// Student Pages
import StudentDashboard from './pages/student/Dashboard'
import StudentProfile from './pages/student/Profile'
import StudentRoom from './pages/student/Room'
import StudentFees from './pages/student/Fees'
import StudentAttendance from './pages/student/Attendance'
import StudentComplaints from './pages/student/Complaints'
import StudentNotifications from './pages/student/Notifications'

// Warden Pages
import WardenDashboard from './pages/warden/Dashboard'
import WardenRooms from './pages/warden/Rooms'
import WardenAttendance from './pages/warden/Attendance'
import WardenComplaints from './pages/warden/Complaints'

// Shared
import Profile from './pages/shared/Profile'
import NotFound from './pages/public/NotFound'

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={`/${user.role}/dashboard`} replace />
  return children
}

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to={`/${user.role}/dashboard`} replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3000, style: { borderRadius: '12px', fontSize: '14px' } }} />
        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="students" element={<ManageStudents />} />
            <Route path="rooms" element={<ManageRooms />} />
            <Route path="fees" element={<ManageFees />} />
            <Route path="complaints" element={<ManageComplaints />} />
            <Route path="notifications" element={<ManageNotifications />} />
            <Route path="wardens" element={<ManageWardens />} />
            <Route path="reports" element={<Reports />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Student */}
          <Route path="/student" element={<ProtectedRoute roles={['student']}><DashboardLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="profile" element={<StudentProfile />} />
            <Route path="room" element={<StudentRoom />} />
            <Route path="fees" element={<StudentFees />} />
            <Route path="attendance" element={<StudentAttendance />} />
            <Route path="complaints" element={<StudentComplaints />} />
            <Route path="notifications" element={<StudentNotifications />} />
          </Route>

          {/* Warden */}
          <Route path="/warden" element={<ProtectedRoute roles={['warden']}><DashboardLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<WardenDashboard />} />
            <Route path="rooms" element={<WardenRooms />} />
            <Route path="attendance" element={<WardenAttendance />} />
            <Route path="complaints" element={<WardenComplaints />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
