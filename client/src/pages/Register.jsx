import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, User, Phone, Chrome } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import SelfieCapture from '../components/SelfieCapture'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || '/api'

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '' })
  const [selfieImage, setSelfieImage] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [otpToken, setOtpToken] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const requestSignupOtp = useAuthStore(state => state.requestSignupOtp)
  const verifySignupOtp = useAuthStore(state => state.verifySignupOtp)

  const handleGoogleSignup = () => {
    window.location.href = `${API_URL}/auth/google`
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setIsLoading(true)

    let result
    if (!otpToken) {
      if (!selfieImage) {
        toast.error('Please capture your selfie to continue')
        setIsLoading(false)
        return
      }

      result = await requestSignupOtp(
        formData.name,
        formData.email,
        formData.phone,
        formData.password,
        selfieImage
      )

      if (result.success) {
        setOtpToken(result.otpToken)
        toast.success(result.message || 'OTP sent to your email')
      } else {
        toast.error(result.error || 'Failed to send OTP')
      }
      setIsLoading(false)
      return
    }

    result = await verifySignupOtp(otpToken, otpCode)
    if (result.success) {
      toast.success('Phone verified. Account created successfully!')
      navigate('/dashboard')
    } else {
      toast.error(result.error || 'OTP verification failed')
    }
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen pt-20 pb-12 flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-3xl shadow-2xl shadow-primary-500/10 p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-primary-900 mb-2">Create an Account</h1>
            <p className="text-primary-600">Join Seekho Punjab today.</p>
          </div>

          {!otpToken && (
            <>
              <button
                onClick={handleGoogleSignup}
                type="button"
                className="w-full mb-4 flex items-center justify-center gap-3 px-4 py-3 border-2 border-primary-100 rounded-xl hover:border-primary-300 hover:bg-primary-50 transition-all"
              >
                <Chrome className="w-5 h-5 text-red-500" />
                <span className="font-medium text-primary-700">Continue with Google</span>
              </button>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-primary-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-primary-500">Or sign up with email and phone</span>
                </div>
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  placeholder="Your name"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  pattern="^(\+92|0)[0-9]{10}$"
                  title="Please enter a valid Pakistani phone number (e.g., 03001234567 or +923001234567)"
                  className="w-full pl-12 pr-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  placeholder="+92 300 1234567"
                  required
                />
              </div>
              <p className="text-xs text-primary-500 mt-1.5 px-1">
                Note: Only Pakistan phone numbers with <span className="font-semibold text-primary-700">+92</span> or <span className="font-semibold text-primary-700">0</span> prefix are allowed.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">Selfie Verification</label>
              <SelfieCapture onCapture={setSelfieImage} disabled={isLoading} />
              <p className="text-xs text-primary-500 mt-2">Your selfie is required to verify future logins.</p>
            </div>

            {otpToken && (
              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">Email/Phone OTP</label>
                <input
                  type="text"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  placeholder="Enter 6-digit OTP"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-primary-500/30 transition-all disabled:opacity-50 btn-shine"
            >
              {isLoading
                ? (otpToken ? 'Verifying OTP...' : 'Sending OTP...')
                : (otpToken ? 'Verify OTP & Create Account' : 'Send OTP')}
            </button>

            {otpToken && (
              <button
                type="button"
                onClick={() => {
                  setOtpToken('')
                  setOtpCode('')
                }}
                className="w-full py-3 border-2 border-primary-200 text-primary-700 rounded-xl font-semibold hover:bg-primary-50 transition-all"
              >
                Edit details and resend OTP
              </button>
            )}
          </form>

          <p className="mt-6 text-center text-primary-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary-700 hover:text-primary-800">
              Log in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}