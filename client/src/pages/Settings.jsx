import { useEffect, useState } from 'react'
import { Save, UserCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

export default function Settings() {
  const user = useAuthStore((state) => state.user)
  const updateProfile = useAuthStore((state) => state.updateProfile)

  const [formData, setFormData] = useState({
    name: '',
    avatar: ''
  })
  const [isSaving, setIsSaving] = useState(false)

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

  return (
    <div className="min-h-screen pt-24 pb-12 bg-primary-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl shadow-lg border border-primary-100 p-8">
          <h1 className="text-3xl font-bold text-primary-900">Settings</h1>
          <p className="mt-2 text-primary-600">Edit your profile name and photo.</p>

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
        </div>
      </div>
    </div>
  )
}
