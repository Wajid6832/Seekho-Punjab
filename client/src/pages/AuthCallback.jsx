import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function AuthCallback() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const socialLogin = useAuthStore(state => state.socialLogin)

  useEffect(() => {
    const token = searchParams.get('token')
    const userString = searchParams.get('user')
    if (token && userString) {
      const user = JSON.parse(decodeURIComponent(userString))
      socialLogin(token, user)
      navigate('/dashboard')
    } else {
      navigate('/login')
    }
  }, [])

  return (
    <div className="min-h-screen pt-24 pb-12 bg-primary-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-primary-900">Signing you in...</h1>
      </div>
    </div>
  )
}
