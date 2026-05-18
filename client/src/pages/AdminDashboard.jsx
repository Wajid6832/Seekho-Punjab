import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LayoutDashboard, Users, BookOpen, ShoppingCart, DollarSign, CheckCircle, XCircle, Star, Pencil, ArrowUp, ArrowDown, GripVertical } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import axios from 'axios'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

// Force local backend URL for seamless local testing environment
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [courses, setCourses] = useState([])
  const [orders, setOrders] = useState([])
  const [testimonials, setTestimonials] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const token = useAuthStore(state => state.token)
  const navigate = useNavigate()

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } }
      
      const [statsRes, usersRes, coursesRes, ordersRes, testimonialsRes] = await Promise.all([
        axios.get(`${API_URL}/admin/stats`, config),
        axios.get(`${API_URL}/admin/users`, config),
        axios.get(`${API_URL}/admin/courses`, config),
        axios.get(`${API_URL}/admin/orders`, config),
        axios.get(`${API_URL}/admin/testimonials`, config)
      ])
      
      setStats(statsRes.data)
      setUsers(usersRes.data)
      setCourses(coursesRes.data)
      setOrders(ordersRes.data)
      setTestimonials(testimonialsRes.data)
    } catch (error) {
      toast.error('Failed to load dashboard data')
    }
  }

  const handleApproveCourse = async (courseId) => {
    try {
      await axios.put(`${API_URL}/admin/approve-course/${courseId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Course approved!')
      fetchDashboardData()
    } catch (error) {
      toast.error('Failed to approve course')
    }
  }

  const handleApproveTestimonial = async (testimonialId) => {
    try {
      await axios.put(`${API_URL}/admin/testimonials/${testimonialId}/approve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Testimonial approved')
      fetchDashboardData()
    } catch (error) {
      toast.error('Failed to approve testimonial')
    }
  }

  const handleRejectTestimonial = async (testimonialId) => {
    try {
      await axios.put(`${API_URL}/admin/testimonials/${testimonialId}/reject`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Testimonial rejected')
      fetchDashboardData()
    } catch (error) {
      toast.error('Failed to reject testimonial')
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure?')) return
    try {
      await axios.delete(`${API_URL}/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('User deleted')
      fetchDashboardData()
    } catch (error) {
      toast.error('Failed to delete user')
    }
  }

  const handleUpdateInstructor = async (userId, payload) => {
    try {
      await axios.put(`${API_URL}/admin/instructors/${userId}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Instructor updated')
      fetchDashboardData()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update instructor')
      throw error
    }
  }

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'testimonials', label: 'Testimonials', icon: Star },
  ]

  return (
    <div className="min-h-screen pt-24 pb-12 bg-primary-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:w-64 flex-shrink-0"
          >
            <div className="bg-white rounded-2xl shadow-lg p-4">
              <div className="mb-8 px-4">
                <h2 className="text-2xl font-bold text-primary-900">Admin Panel</h2>
                <p className="text-sm text-primary-500">Seekho Punjab</p>
              </div>
              
              <nav className="space-y-2">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      activeTab === item.id
                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                        : 'text-primary-600 hover:bg-primary-50'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </motion.div>

          <div className="flex-1">
            <div className="flex justify-end mb-6">
              <button
                onClick={() => navigate('/add-course')}
                className="rounded-full bg-primary-600 px-5 py-3 text-sm font-semibold text-white hover:bg-primary-700 transition"
              >
                Add Course
              </button>
            </div>
            {activeTab === 'overview' && stats && (
              <OverviewTab stats={stats} />
            )}
            {activeTab === 'users' && (
              <UsersTab
                users={users}
                onDelete={handleDeleteUser}
                onUpdateInstructor={handleUpdateInstructor}
                token={token}
              />
            )}
            {activeTab === 'courses' && (
              <CoursesTab courses={courses} onApprove={handleApproveCourse} token={token} />
            )}
            {activeTab === 'orders' && (
              <OrdersTab orders={orders} token={token} onRefresh={fetchDashboardData} />
            )}
            {activeTab === 'testimonials' && (
              <TestimonialsTab
                testimonials={testimonials}
                onApprove={handleApproveTestimonial}
                onReject={handleRejectTestimonial}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function OverviewTab({ stats }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Users}
          label="Total Users"
          value={stats.totalUsers}
          trend="+12%"
          color="bg-blue-500"
        />
        <StatCard
          icon={BookOpen}
          label="Total Courses"
          value={stats.totalCourses}
          trend="+5%"
          color="bg-purple-500"
        />
        <StatCard
          icon={ShoppingCart}
          label="Total Orders"
          value={stats.totalOrders}
          trend="+18%"
          color="bg-orange-500"
        />
        <StatCard
          icon={DollarSign}
          label="Revenue"
          value={`PKR ${stats.totalRevenue.toLocaleString()}`}
          trend="+24%"
          color="bg-green-500"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-primary-900 mb-6">Revenue Overview</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stats.monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="_id" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke="#059669" 
                strokeWidth={3}
                dot={{ fill: '#059669', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  )
}

function StatCard({ icon: Icon, label, value, trend, color }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <span className="text-sm font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
          {trend}
        </span>
      </div>
      <h3 className="text-2xl font-bold text-primary-900">{value}</h3>
      <p className="text-primary-500">{label}</p>
    </motion.div>
  )
}

function UsersTab({ users, onDelete, onUpdateInstructor, token }) {
  const [editingInstructor, setEditingInstructor] = useState(null)
  const [formData, setFormData] = useState({ name: '', avatar: '', bio: '' })
  const [avatarPreview, setAvatarPreview] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)
  const [isLoadingUser, setIsLoadingUser] = useState(false)

  const fetchUserDetails = async (userId) => {
    if (selectedUserId === userId) {
      setSelectedUserId(null)
      setSelectedUser(null)
      return
    }
    setIsLoadingUser(true)
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } }
      const res = await axios.get(`${API_URL}/admin/users/${userId}`, config)
      setSelectedUser(res.data)
      setSelectedUserId(userId)
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load user details')
    } finally {
      setIsLoadingUser(false)
    }
  }

  const startEditingInstructor = (user) => {
    setEditingInstructor(user)
    setFormData({
      name: user.name || '',
      avatar: user.avatar || '',
      bio: user.bio || ''
    })
    setAvatarPreview(user.avatar || '')
  }

  const closeEditor = () => {
    setEditingInstructor(null)
    setFormData({ name: '', avatar: '', bio: '' })
    setAvatarPreview('')
    setIsSaving(false)
  }

  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result
      setFormData((prev) => ({ ...prev, avatar: dataUrl }))
      setAvatarPreview(dataUrl)
    }
    reader.readAsDataURL(file)
  }

  const handleSaveInstructor = async (e) => {
    e.preventDefault()
    if (!editingInstructor) return

    setIsSaving(true)
    try {
      await onUpdateInstructor(editingInstructor._id, {
        name: formData.name,
        avatar: formData.avatar,
        bio: formData.bio
      })
      closeEditor()
    } catch {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-primary-100">
          <h3 className="text-lg font-bold text-primary-900">All Users</h3>
          <p className="text-sm text-primary-500 mt-1">Click any user to view full details.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-primary-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-primary-700">User</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-primary-700">Role</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-primary-700">Joined</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-primary-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-100">
              {users.map((user) => (
                <>
                  <tr
                    key={user._id}
                    className={`hover:bg-primary-50/50 cursor-pointer ${selectedUserId === user._id ? 'bg-primary-50/80' : ''}`}
                    onClick={() => fetchUserDetails(user._id)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-10 h-10 rounded-full object-cover border border-primary-200"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold">
                            {user.name?.[0] || '?'}
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-primary-900">{user.name}</p>
                          <p className="text-sm text-primary-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        user.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : user.role === 'instructor'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-primary-600">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-3">
                        {user.role === 'instructor' && (
                          <button
                            onClick={() => startEditingInstructor(user)}
                            className="text-blue-500 hover:text-blue-700"
                            title="Edit instructor"
                          >
                            <Pencil className="w-5 h-5" />
                          </button>
                        )}
                        <button
                          onClick={() => onDelete(user._id)}
                          className="text-red-500 hover:text-red-700"
                          title="Delete user"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>

                  {selectedUserId === user._id && (
                    <tr key={`details-${user._id}`}>
                      <td colSpan={4} className="bg-primary-50/40 px-6 py-6 border-t border-b border-primary-100">
                        {isLoadingUser ? (
                          <div className="text-sm text-primary-500 p-2">Loading details...</div>
                        ) : selectedUser ? (
                          <div className="flex flex-col lg:flex-row lg:gap-6 gap-4">
                            <div className="flex flex-col items-start gap-3 lg:w-72">
                              <div className="flex items-center gap-3">
                                {selectedUser.avatar ? (
                                  <img
                                    src={selectedUser.avatar}
                                    alt={selectedUser.name}
                                    className="w-16 h-16 rounded-full object-cover border border-primary-200"
                                  />
                                ) : (
                                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold">
                                    {selectedUser.name?.[0] || '?'}
                                  </div>
                                )}
                                <div>
                                  <p className="font-semibold text-primary-900">{selectedUser.name}</p>
                                  <p className="text-sm text-primary-500">{selectedUser.email}</p>
                                </div>
                              </div>

                              <div className="w-full">
                                <p className="text-sm font-semibold text-primary-700 mb-2">Selfie</p>
                                {selectedUser.selfieImage ? (
                                  <img
                                    src={selectedUser.selfieImage}
                                    alt="User selfie"
                                    className="w-60 max-w-full h-40 object-cover rounded-2xl border border-primary-200"
                                  />
                                ) : (
                                  <div className="text-sm text-primary-500">No selfie on file.</div>
                                )}
                              </div>
                            </div>

                            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <DetailRow label="Phone" value={selectedUser.phone || '-'} />
                              <DetailRow label="Role" value={selectedUser.role || '-'} />
                              <DetailRow
                                label="Selfie Verified"
                                value={selectedUser.selfieVerifiedAt ? new Date(selectedUser.selfieVerifiedAt).toLocaleString() : 'Not verified'}
                              />
                              <DetailRow label="Is Active" value={selectedUser.isActive ? 'Yes' : 'No'} />
                              <DetailRow label="Joined" value={selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString() : '-'} />
                              <DetailRow label="Bio" value={selectedUser.bio || '-'} />
                            </div>

                            <div className="self-start lg:self-end">
                              <button
                                onClick={() => { setSelectedUserId(null); setSelectedUser(null); }}
                                className="text-xs px-3 py-1.5 bg-primary-200 hover:bg-primary-300 text-primary-700 rounded-lg transition font-medium"
                              >
                                Close
                              </button>
                            </div>
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editingInstructor && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h4 className="text-lg font-bold text-primary-900">Edit Instructor</h4>
          <p className="text-sm text-primary-500 mt-1">Update instructor name and picture.</p>

          <form className="mt-5 space-y-5" onSubmit={handleSaveInstructor}>
            <label className="block">
              <span className="text-sm font-medium text-primary-700">Instructor Name</span>
              <input
                required
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-primary-700">Instructor Picture</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarFileChange}
                className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-primary-700">Picture URL (Optional)</span>
              <input
                value={formData.avatar}
                onChange={(e) => {
                  const nextAvatar = e.target.value
                  setFormData((prev) => ({ ...prev, avatar: nextAvatar }))
                  setAvatarPreview(nextAvatar)
                }}
                placeholder="https://example.com/instructor.jpg"
                className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
              />
            </label>

            {avatarPreview && (
              <img
                src={avatarPreview}
                alt="Instructor preview"
                className="h-28 w-28 rounded-2xl object-cover border border-primary-200"
              />
            )}

            <label className="block">
              <span className="text-sm font-medium text-primary-700">Bio (Optional)</span>
              <textarea
                rows="3"
                value={formData.bio}
                onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
              />
            </label>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 disabled:opacity-60"
              >
                {isSaving ? 'Saving...' : 'Save Instructor'}
              </button>
              <button
                type="button"
                onClick={closeEditor}
                className="px-5 py-2.5 rounded-xl border border-primary-200 text-primary-700 text-sm font-semibold hover:bg-primary-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

function DetailRow({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold text-primary-500">{label}</p>
      <p className="text-sm font-medium text-primary-900 break-words">{String(value)}</p>
    </div>
  )
}

function CoursesTab({ courses, onApprove, token }) {
  const [localCourses, setLocalCourses] = useState([])
  const [saving, setSaving] = useState(false)
  const [orderChanged, setOrderChanged] = useState(false)

  useEffect(() => {
    const sorted = [...courses].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    setLocalCourses(sorted)
    setOrderChanged(false)
  }, [courses])

  const moveUp = (index) => {
    if (index === 0) return
    const next = [...localCourses]
    ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
    setLocalCourses(next)
    setOrderChanged(true)
  }

  const moveDown = (index) => {
    if (index === localCourses.length - 1) return
    const next = [...localCourses]
    ;[next[index], next[index + 1]] = [next[index + 1], next[index]]
    setLocalCourses(next)
    setOrderChanged(true)
  }

  const saveOrder = async () => {
    setSaving(true)
    try {
      await axios.put(
        `${API_URL}/admin/courses/reorder`,
        { orderedIds: localCourses.map((c) => c._id) },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      toast.success('Course order saved!')
      setOrderChanged(false)
    } catch {
      toast.error('Failed to save order')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="p-6 border-b border-primary-100 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-primary-900">All Courses</h3>
          <p className="text-sm text-primary-500 mt-0.5">Use arrows to reorder how courses appear on the site</p>
        </div>
        {orderChanged && (
          <button
            onClick={saveOrder}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 disabled:opacity-60 transition"
          >
            {saving ? 'Saving...' : 'Save Order'}
          </button>
        )}
      </div>
      <div className="divide-y divide-primary-100">
        {localCourses.map((course, index) => (
          <div key={course._id} className="p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between hover:bg-primary-50/50">
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-center gap-1 text-primary-300">
                <button
                  onClick={() => moveUp(index)}
                  disabled={index === 0}
                  className="p-1 rounded hover:bg-primary-100 disabled:opacity-30 transition"
                  title="Move up"
                >
                  <ArrowUp className="w-4 h-4 text-primary-600" />
                </button>
                <span className="text-xs font-bold text-primary-400">{index + 1}</span>
                <button
                  onClick={() => moveDown(index)}
                  disabled={index === localCourses.length - 1}
                  className="p-1 rounded hover:bg-primary-100 disabled:opacity-30 transition"
                  title="Move down"
                >
                  <ArrowDown className="w-4 h-4 text-primary-600" />
                </button>
              </div>
              <img
                src={course.thumbnail || '/placeholder-course.jpg'}
                alt={course.title}
                className="w-20 h-14 object-cover rounded-lg"
              />
              <div>
                <h4 className="font-semibold text-primary-900">{course.title}</h4>
                <p className="text-sm text-primary-500">by {course.instructorName || course.instructor?.name || 'Unknown'}</p>
                <p className="text-sm text-primary-600 mt-1">PKR {course.price}</p>
                <p className={`text-xs font-semibold mt-2 inline-flex items-center px-3 py-1 rounded-full ${course.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {course.isApproved ? 'Approved' : 'Pending Approval'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to={`/admin/edit-course/${course._id}`}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Edit
              </Link>
              {!course.isApproved && (
                <button
                  onClick={() => onApprove(course._id)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  <CheckCircle className="w-4 h-4" />
                  Approve
                </button>
              )}
            </div>
          </div>
        ))}
        {localCourses.length === 0 && (
          <div className="p-12 text-center text-primary-500">
            No courses available
          </div>
        )}
      </div>
    </div>
  )
}

function OrdersTab({ orders, token, onRefresh }) {
  const [isProcessing, setIsProcessing] = useState(false)

  const updateOrderStatus = async (orderId, action) => {
    setIsProcessing(true)
    try {
      await axios.put(
        `${API_URL}/admin/orders/${orderId}/${action}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )
      toast.success(action === 'accept' ? 'Order completed' : 'Order rejected')
      if (typeof onRefresh === 'function') await onRefresh()
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update order')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="p-6 border-b border-primary-100 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-primary-900">Recent Orders</h3>
          <p className="text-sm text-primary-500 mt-1">Pending orders must be approved from the admin panel.</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-primary-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary-700">Order ID</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary-700">Customer Details</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary-700">Course</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary-700">Amount</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary-700">Status</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-primary-700">Admin Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-primary-100">
            {orders.map((order) => {
              // Use ONLY paymentStatus (requirement: show Pending after successful payment until admin Accept)
              const rawStatus = String(order.paymentStatus || '').toLowerCase()

              let statusLabel = 'Pending'
              let statusClass = 'bg-yellow-100 text-yellow-700'

              if (rawStatus === 'completed') {
                statusLabel = 'Completed'
                statusClass = 'bg-green-100 text-green-700'
              } else if (rawStatus === 'rejected') {
                statusLabel = 'Rejected'
                statusClass = 'bg-red-100 text-red-700'
              } else {
                statusLabel = 'Pending'
                statusClass = 'bg-yellow-100 text-yellow-700'
              }

              return (
                <tr key={order._id} className="hover:bg-primary-50/50">
                  <td className="px-6 py-4 font-mono text-sm text-primary-600">
                    #{order._id?.slice(-8).toUpperCase() || 'N/A'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-primary-900 text-sm">{order.user?.name || 'Guest User'}</div>
                    <div className="text-xs text-primary-500">{order.user?.email || order.user?.phone || 'no-contact'}</div>
                  </td>
                  <td className="px-6 py-4 text-primary-600">{order.course?.title || order.item?.name || '-'}</td>
                  <td className="px-6 py-4 font-medium text-primary-900">
                    PKR {order.amount?.toLocaleString() || '0'}
                  </td>

                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusClass}`}>
                      {statusLabel}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-right">
                    {statusLabel === 'Pending' ? (
                      <div className="flex justify-end gap-3">
                        <button
                          disabled={isProcessing}
                          onClick={() => updateOrderStatus(order._id, 'accept')}
                          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-60 text-xs font-semibold shadow-sm"
                        >
                          Accept
                        </button>
                        <button
                          disabled={isProcessing}
                          onClick={() => updateOrderStatus(order._id, 'reject')}
                          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-60 text-xs font-semibold shadow-sm"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <div className="text-sm text-primary-500 pr-4">—</div>
                    )}
                  </td>
                </tr>
              )
            })}

            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="p-12 text-center text-primary-500">
                  No orders found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function TestimonialsTab({ testimonials, onApprove, onReject }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="p-6 border-b border-primary-100">
        <h3 className="text-lg font-bold text-primary-900">Testimonial Requests</h3>
      </div>
      <div className="divide-y divide-primary-100">
        {testimonials.map((item) => (
          <div key={item._id} className="p-6 hover:bg-primary-50/50">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
              <div>
                <h4 className="font-semibold text-primary-900">{item.name} ({item.role})</h4>
                <p className="text-sm text-primary-600 mt-1">Course: {item.course?.title || 'N/A'}</p>
                <p className="text-sm text-primary-500">
                  User: {item.user?.name || item.name || 'Unknown'} ({item.user?.email || item.user?.phone || 'no-email'})
                </p>
                <p className="mt-3 text-primary-700">"{item.feedback}"</p>
                {item.impact && <p className="text-sm text-primary-600 mt-2">Impact: {item.impact}</p>}
                <span className={`inline-flex mt-3 px-3 py-1 rounded-full text-xs font-semibold ${
                  item.status === 'approved' || item.status === 'success' 
                    ? 'bg-green-100 text-green-700' 
                    : item.status === 'rejected' || item.status === 'failed' 
                    ? 'bg-red-100 text-red-700' 
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {item.status || 'pending'}
                </span>
              </div>
              <div className="flex gap-3">
                {item.status !== 'approved' && item.status !== 'success' && (
                  <button
                    onClick={() => onApprove(item._id)}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                  >
                    Approve
                  </button>
                )}
                {item.status !== 'rejected' && item.status !== 'failed' && (
                  <button
                    onClick={() => onReject(item._id)}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Reject
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {testimonials.length === 0 && (
          <div className="p-12 text-center text-primary-500">
            No testimonial requests
          </div>
        )}
      </div>
    </div>
  )
}
