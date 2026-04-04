import { useAuthStore } from '../store/authStore'

export default function Dashboard() {
  const user = useAuthStore(state => state.user)

  return (
    <div className="min-h-screen pt-24 pb-12 bg-primary-50 text-center">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-primary-900">Dashboard</h1>
        <p className="mt-4 text-primary-600">Your learner dashboard is under construction.</p>

        {user?.role === 'admin' ? (
          <div className="mt-12 bg-white rounded-3xl shadow-lg p-8 border border-primary-100">
            <h2 className="text-2xl font-semibold text-primary-900">Admin access granted</h2>
            <p className="mt-3 text-primary-600">Use the admin panel to manage courses and users.</p>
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
