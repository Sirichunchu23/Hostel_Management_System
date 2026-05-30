import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { userAPI, authAPI } from '../../services/api'
import { Spinner } from '../../components/common'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' })
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPass, setSavingPass] = useState(false)

  const handleProfileSave = async () => {
    setSavingProfile(true)
    try {
      const formData = new FormData()
      formData.append('name', profileForm.name)
      formData.append('phone', profileForm.phone)
      const { data } = await userAPI.updateProfile(formData)
      updateUser(data.user)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update')
    } finally { setSavingProfile(false) }
  }

  const handlePassSave = async () => {
    if (passForm.newPassword !== passForm.confirmPassword) return toast.error('Passwords do not match')
    if (passForm.newPassword.length < 6) return toast.error('Password must be at least 6 characters')
    setSavingPass(true)
    try {
      await authAPI.updatePassword({ currentPassword: passForm.currentPassword, newPassword: passForm.newPassword })
      toast.success('Password changed successfully!')
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally { setSavingPass(false) }
  }

  const roleColors = { admin: 'from-blue-600 to-blue-800', warden: 'from-purple-600 to-purple-800', student: 'from-emerald-600 to-emerald-800' }

  return (
    <div className="space-y-5">
      <h1 className="page-title">My Profile</h1>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Avatar Card */}
        <div className="card text-center">
          <div className={`w-24 h-24 bg-gradient-to-br ${roleColors[user?.role]} rounded-2xl flex items-center justify-center text-4xl font-bold text-white mx-auto`}>
            {user?.avatar ? <img src={user.avatar} alt="" className="w-24 h-24 rounded-2xl object-cover" /> : user?.name?.charAt(0)}
          </div>
          <h2 className="text-xl font-bold text-gray-900 mt-4">{user?.name}</h2>
          <p className="text-gray-500 text-sm">{user?.email}</p>
          <span className={`mt-3 inline-block text-xs font-semibold px-3 py-1 rounded-full text-white bg-gradient-to-r ${roleColors[user?.role]} capitalize`}>
            {user?.role}
          </span>
        </div>

        {/* Edit Profile */}
        <div className="card">
          <h3 className="section-title">Edit Profile</h3>
          <div className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input type="text" value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input type="email" value={user?.email} disabled className="input bg-gray-50 text-gray-400 cursor-not-allowed" />
              <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
            </div>
            <div>
              <label className="label">Phone Number</label>
              <input type="text" value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} className="input" />
            </div>
            <button onClick={handleProfileSave} disabled={savingProfile} className="btn-primary w-full justify-center">
              {savingProfile ? <><Spinner size="sm" />Saving...</> : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Change Password */}
        <div className="card">
          <h3 className="section-title">Change Password</h3>
          <div className="space-y-4">
            <div>
              <label className="label">Current Password</label>
              <input type="password" value={passForm.currentPassword} onChange={e => setPassForm({ ...passForm, currentPassword: e.target.value })} className="input" placeholder="••••••••" />
            </div>
            <div>
              <label className="label">New Password</label>
              <input type="password" value={passForm.newPassword} onChange={e => setPassForm({ ...passForm, newPassword: e.target.value })} className="input" placeholder="Min. 6 characters" />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" value={passForm.confirmPassword} onChange={e => setPassForm({ ...passForm, confirmPassword: e.target.value })} className="input" placeholder="Re-enter new password" />
            </div>
            <button onClick={handlePassSave} disabled={savingPass} className="btn-primary w-full justify-center">
              {savingPass ? <><Spinner size="sm" />Updating...</> : 'Change Password'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
