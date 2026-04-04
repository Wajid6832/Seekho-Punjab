import { useState } from 'react'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

const MASTER_ADMIN_EMAIL = (import.meta.env.VITE_MASTER_ADMIN_EMAIL || 'admin@seekhopunjab.com').trim().toLowerCase()

export default function Dashboard() {
  const user = useAuthStore(state => state.user)
  const requiresPasswordChange = useAuthStore(state => state.requiresPasswordChange)
  const changePassword = useAuthStore(state => state.changePassword)
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [isUpdating, setIsUpdating] = useState(false)
  const isMasterAdmin = user?.role === 'admin' && String(user?.email || '').trim().toLowerCase() === MASTER_ADMIN_EMAIL

  const handlePasswordChange = async (e) => {
    e.preventDefault()

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New password and confirm password must match')
      return
    }

    setIsUpdating(true)
    const result = await changePassword(passwordForm.currentPassword, passwordForm.newPassword)
    if (result.success) {
      toast.success('Password changed successfully')
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } else {
      toast.error(result.error || 'Failed to change password')
    }
    setIsUpdating(false)
  }

  return (
    <div className="min-h-screen pt-24 pb-12 bg-primary-50 text-center">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-primary-900">Dashboard</h1>
        <p className="mt-4 text-primary-600">Your learner dashboard is under construction.</p>

        {isMasterAdmin ? (
          <div className="mt-12 bg-white rounded-3xl shadow-lg p-8 border border-primary-100">
            <h2 className="text-2xl font-semibold text-primary-900">Admin access granted</h2>
            <p className="mt-3 text-primary-600">Use the admin panel to manage courses and users.</p>

            {requiresPasswordChange && (
              <div className="mt-6 rounded-xl border border-yellow-300 bg-yellow-50 p-4 text-left">
                <p className="text-sm font-semibold text-yellow-800">Security notice</p>
                <p className="mt-1 text-sm text-yellow-700">
                  You logged in with the master/default password. Please change it now.
                </p>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="mt-6 grid gap-4 text-left">
              <h3 className="text-lg font-semibold text-primary-900">Change Admin Password</h3>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                placeholder="Current password"
                className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                required
              />
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                placeholder="New password"
                className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                required
              />
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                placeholder="Confirm new password"
                className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                required
              />
              <button
                type="submit"
                disabled={isUpdating}
                className="w-full sm:w-auto px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 disabled:opacity-50"
              >
                {isUpdating ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>
        ) : (
          <div className="mt-12 bg-white rounded-3xl shadow-lg p-8 border border-primary-100">
            <h2 className="text-2xl font-semibold text-primary-900">Welcome to your learning dashboard</h2>
            <p className="mt-3 text-primary-600">Browse courses, manage your cart, and continue learning.</p>
          </div>
        )}
      </div>
    </div>
  )
}
