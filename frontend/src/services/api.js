import axios from 'axios'

const API = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
}, (error) => Promise.reject(error))

// Handle 401 globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updatePassword: (data) => API.put('/auth/updatepassword', data),
  logout: () => API.post('/auth/logout'),
}

// Students
export const studentAPI = {
  getAll: (params) => API.get('/students', { params }),
  getMe: () => API.get('/students/me'),
  getById: (id) => API.get(`/students/${id}`),
  create: (data) => API.post('/students', data),
  update: (id, data) => API.put(`/students/${id}`, data),
  delete: (id) => API.delete(`/students/${id}`),
}

// Rooms
export const roomAPI = {
  getAll: (params) => API.get('/rooms', { params }),
  getById: (id) => API.get(`/rooms/${id}`),
  create: (data) => API.post('/rooms', data),
  update: (id, data) => API.put(`/rooms/${id}`, data),
  delete: (id) => API.delete(`/rooms/${id}`),
  allocate: (data) => API.post('/rooms/allocate', data),
  vacate: (id) => API.put(`/rooms/allocations/${id}/vacate`),
}

// Allocations
export const allocationAPI = {
  getAll: (params) => API.get('/allocations', { params }),
}

// Fees
export const feeAPI = {
  getAll: (params) => API.get('/fees', { params }),
  getById: (id) => API.get(`/fees/${id}`),
  create: (data) => API.post('/fees', data),
  update: (id, data) => API.put(`/fees/${id}`, data),
  markPaid: (id, data) => API.put(`/fees/${id}/pay`, data),
  generateBulk: (data) => API.post('/fees/bulk', data),
}

// Complaints
export const complaintAPI = {
  getAll: (params) => API.get('/complaints', { params }),
  getById: (id) => API.get(`/complaints/${id}`),
  create: (data) => API.post('/complaints', data),
  update: (id, data) => API.put(`/complaints/${id}`, data),
  respond: (id, data) => API.post(`/complaints/${id}/respond`, data),
  delete: (id) => API.delete(`/complaints/${id}`),
}

// Attendance
export const attendanceAPI = {
  getAll: (params) => API.get('/attendance', { params }),
  mark: (data) => API.post('/attendance', data),
  markBulk: (data) => API.post('/attendance/bulk', data),
  getMonthlyReport: (month, year) => API.get(`/attendance/report/${month}/${year}`),
}

// Notifications
export const notificationAPI = {
  getAll: () => API.get('/notifications'),
  create: (data) => API.post('/notifications', data),
  markRead: (id) => API.put(`/notifications/${id}/read`),
  markAllRead: () => API.put('/notifications/read-all'),
  delete: (id) => API.delete(`/notifications/${id}`),
}

// Dashboard
export const dashboardAPI = {
  admin: () => API.get('/dashboard/admin'),
  student: () => API.get('/dashboard/student'),
  warden: () => API.get('/dashboard/warden'),
}

// Users
export const userAPI = {
  getAll: (params) => API.get('/users', { params }),
  updateProfile: (data) => API.put('/users/profile', data),
  createWarden: (data) => API.post('/users/warden', data),
  toggle: (id) => API.put(`/users/${id}/toggle`),
}

export default API
