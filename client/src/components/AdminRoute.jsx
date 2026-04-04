import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

const MASTER_ADMIN_EMAIL = (import.meta.env.VITE_MASTER_ADMIN_EMAIL || 'admin@seekhopunjab.com').trim().toLowerCase()

export default function AdminRoute() {
  const user = useAuthStore(state => state.user)
  const initialized = useAuthStore(state => state.initialized)
  const isMasterAdmin = user?.role === 'admin' && String(user?.email || '').trim().toLowerCase() === MASTER_ADMIN_EMAIL

  if (!initialized) return null
  return isMasterAdmin ? <Outlet /> : <Navigate to="/" replace />
}
