import { useEffect, useState } from 'react'
import { Save, UserCircle, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

export default function Settings() {
  const user = useAuthStore((state) => state.user)
  const updateProfile = useAuthStore((state) => state.updateProfile)
  const changePassword = useAuthStore((state) => state.changePassword)
  const requiresPasswordChange = useAuthStore((state) => state.requiresPasswordChange)

  const [formData, setFormData] = useState({
    name: '',
    avatar: ''
  })
  const [isSaving, setIsSaving] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  useEffect(() => {
    setFormData({
      name: user?.name || '',
      avatar: user?.avatar || ''
    })
  }, [user])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast.error('Name is required')
      return
    }

    setIsSaving(true)
    const result = await updateProfile({
      name: formData.name,
      avatar: formData.avatar
    })

    if (result.success) {
      toast.success('Profile updated successfully')
    } else {
      toast.error(result.error || 'Failed to update profile')
    }

    setIsSaving(false)
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()

    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error('All password fields are required')
      return
    }

    if (passwordForm.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters')
      return
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New password and confirm password must match')
      return
    }

    setIsChangingPassword(true)
    const result = await changePassword(passwordForm.currentPassword, passwordForm.newPassword)

    if (result.success) {
      toast.success('Password updated successfully')
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } else {
      toast.error(result.error || 'Failed to update password')
    }

    setIsChangingPassword(false)
  }

  return (
    <div className="min-h-screen pt-24 pb-12 bg-primary-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl shadow-lg border border-primary-100 p-8">
          <h1 className="text-3xl font-bold text-primary-900">Settings</h1>
          <p className="mt-2 text-primary-600">Edit your profile and manage account security.</p>

          {requiresPasswordChange && (
            <div className="mt-4 rounded-xl border border-yellow-300 bg-yellow-50 p-4">
              <p className="text-sm font-semibold text-yellow-800">Action required</p>
              <p className="text-sm text-yellow-700 mt-1">
                You logged in with the master/default password. Please change it now.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="flex items-center gap-4">
              {formData.avatar ? (
                <img
                  src={formData.avatar}
                  alt="Profile preview"
                  className="w-16 h-16 rounded-full object-cover border border-primary-200"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xl font-bold">
                  {formData.name?.trim()?.[0] || user?.name?.[0] || 'U'}
                </div>
              )}
              <div className="text-sm text-primary-600">Preview</div>
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                placeholder="Your full name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">Photo URL</label>
              <input
                type="url"
                value={formData.avatar}
                onChange={(e) => setFormData((prev) => ({ ...prev, avatar: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                placeholder="https://example.com/profile.jpg"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-600 text-white font-semibold hover:bg-primary-700 disabled:opacity-60"
            >
              {isSaving ? <UserCircle className="w-5 h-5" /> : <Save className="w-5 h-5" />}
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-primary-100">
            <h2 className="text-2xl font-bold text-primary-900">Change Password</h2>
            <p className="mt-2 text-primary-600">Update your password by verifying your current password first.</p>

            <form onSubmit={handlePasswordChange} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">Current Password</label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                  placeholder="Enter current password"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">New Password</label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                  placeholder="Minimum 8 characters"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">Confirm New Password</label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                  placeholder="Re-enter new password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isChangingPassword}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-700 text-white font-semibold hover:bg-primary-800 disabled:opacity-60"
              >
                <Lock className="w-5 h-5" />
                {isChangingPassword ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
