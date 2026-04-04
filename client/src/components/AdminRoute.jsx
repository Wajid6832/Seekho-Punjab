import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function AdminRoute() {
  const user = useAuthStore(state => state.user)
  const initialized = useAuthStore(state => state.initialized)

  if (!initialized) return null
  return user?.role === 'admin' ? <Outlet /> : <Navigate to="/" replace />
}
