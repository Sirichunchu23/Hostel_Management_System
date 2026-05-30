import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { MdMeetingRoom } from 'react-icons/md'
import { Spinner } from '../../components/common'
import toast from 'react-hot-toast'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    phone: '', course: '', year: '1', department: '', gender: ''
  })

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match')
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
    setLoading(true)
    try {
      await register(form)
      navigate('/student/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <MdMeetingRoom className="text-white text-2xl" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Create Student Account</h1>
          <p className="text-gray-500 text-sm mt-1">Fill in your details to register</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div>
              <label className="label">Full Name</label>
              <input type="text" name="name" value={form.name} onChange={handleChange}
                placeholder="Arjun Sharma" className="input" required />
            </div>

            <div>
              <label className="label">Email Address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange}
                placeholder="arjun@email.com" className="input" required />
            </div>

            <div>
              <label className="label">Phone Number</label>
              <input type="text" name="phone" value={form.phone} onChange={handleChange}
                placeholder="9876543210" className="input" />
            </div>

            <div>
              <label className="label">Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange} className="input">
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="label">Course</label>
              <input type="text" name="course" value={form.course} onChange={handleChange}
                placeholder="B.Tech" className="input" required />
            </div>

            <div>
              <label className="label">Department</label>
              <input type="text" name="department" value={form.department} onChange={handleChange}
                placeholder="Computer Science" className="input" required />
            </div>

            <div>
              <label className="label">Year</label>
              <select name="year" value={form.year} onChange={handleChange} className="input">
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
                <option value="5">Year 5</option>
              </select>
            </div>

            <div />

            <div>
              <label className="label">Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange}
                placeholder="Min. 6 characters" className="input" required />
            </div>

            <div>
              <label className="label">Confirm Password</label>
              <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange}
                placeholder="Re-enter password" className="input" required />
            </div>

            <div className="md:col-span-2">
              <button type="submit" disabled={loading}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60">
                {loading ? <><Spinner size="sm" /> Creating Account...</> : 'Create Account'}
              </button>
            </div>

          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700">Sign in</Link>
          </p>
        </div>
        <p className="text-center text-xs text-gray-400 mt-4">
          <Link to="/" className="hover:text-primary-600">← Back to Home</Link>
        </p>
      </div>
    </div>
  )
}
