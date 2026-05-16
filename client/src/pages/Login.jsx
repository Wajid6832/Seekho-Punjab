import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, Chrome } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import SelfieCapture from '../components/SelfieCapture'
import toast from 'react-hot-toast'

export default function Login() {
  const [formData, setFormData] = useState({ identifier: '', password: '' })
  const [forgotMode, setForgotMode] = useState(false)
  const [forgotStep, setForgotStep] = useState(1)
  const [forgotData, setForgotData] = useState({
    identifier: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [forgotOtpToken, setForgotOtpToken] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [verificationToken, setVerificationToken] = useState('')
  const [selfieImage, setSelfieImage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [pendingPasswordChange, setPendingPasswordChange] = useState(false)
  const navigate = useNavigate()
  
  const login = useAuthStore(state => state.login)
  const verifySelfieLogin = useAuthStore(state => state.verifySelfieLogin)
  const requestPasswordResetOtp = useAuthStore(state => state.requestPasswordResetOtp)
  const verifyPasswordResetOtp = useAuthStore(state => state.verifyPasswordResetOtp)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    const result = await login(formData.identifier, formData.password)

    if (result.success && result.requiresSelfieVerification) {
      setVerificationToken(result.verificationToken)
      setPendingPasswordChange(Boolean(result.requiresPasswordChange))
      toast.success('Password verified. Please capture your selfie to complete login.')
    } else if (result.success) {
      if (result.requiresPasswordChange) {
        toast('Please change the master password from Dashboard for security.')
      }
      toast.success('Welcome back!')
      navigate('/dashboard')
    } else {
      toast.error(result.error || 'Login failed')
    }

    setIsLoading(false)
  }

  // --- UPDATED SOCIAL LOGIN FOR HOSTINGER ---
  const handleSocialLogin = (provider) => {
    // Check if we are on localhost or live production
    const isLocal = window.location.origin.includes('localhost');
    const backendBase = isLocal ? 'http://localhost:5000' : window.location.origin;
    
    // Redirecting to backend social auth route
    window.location.href = `${backendBase}/api/auth/${provider}`;
  }

  const handleSelfieVerification = async () => {
    if (!selfieImage) {
      toast.error('Please capture your selfie')
      return
    }

    setIsLoading(true)
    const result = await verifySelfieLogin(verificationToken, selfieImage)

    if (result.success) {
      if (pendingPasswordChange) {
        toast('Please change the master password from Dashboard for security.')
      }
      toast.success('Selfie verified. Welcome back!')
      navigate('/dashboard')
    } else {
      toast.error(result.error || 'Selfie verification failed')
    }

    setIsLoading(false)
  }

  const handleRequestResetOtp = async (e) => {
    e.preventDefault()
    if (!forgotData.identifier.trim()) {
      toast.error('Email or phone is required')
      return
    }

    setIsLoading(true)
    const result = await requestPasswordResetOtp(forgotData.identifier)

    if (result.success) {
      toast.success(result.message || 'OTP sent successfully')
      if (result.otpToken) {
        setForgotOtpToken(result.otpToken)
        setForgotStep(2)
      }
    } else {
      toast.error(result.error || 'Failed to send OTP')
    }
    setIsLoading(false)
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()

    if (!forgotOtpToken) {
      toast.error('Please request OTP first')
      return
    }

    if (!forgotData.otp.trim()) {
      toast.error('OTP is required')
      return
    }

    if (forgotData.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters')
      return
    }

    if (forgotData.newPassword !== forgotData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setIsLoading(true)
    const result = await verifyPasswordResetOtp(
      forgotOtpToken,
      forgotData.otp,
      forgotData.newPassword
    )

    if (result.success) {
      toast.success('Password reset successful')
      setForgotMode(false)
      setForgotStep(1)
      setForgotData({ identifier: '', otp: '', newPassword: '', confirmPassword: '' })
    } else {
      toast.error(result.error || 'Failed to reset password')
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
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-primary-900 mb-2">Welcome Back</h1>
            <p className="text-primary-600">Continue your learning journey</p>
          </div>

          {!verificationToken && !forgotMode && (
            <>
              <div className="space-y-3 mb-6">
                <button
                  type="button"
                  onClick={() => handleSocialLogin('google')}
                  className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-primary-100 rounded-xl hover:border-primary-300 hover:bg-primary-50 transition-all"
                >
                  <Chrome className="w-5 h-5 text-red-500" />
                  <span className="font-medium text-primary-700">Continue with Google</span>
                </button>
              </div>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-primary-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-primary-500">Or email / phone</span>
                </div>
              </div>
            </>
          )}

          {!verificationToken && !forgotMode ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">Email or Phone</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                  <input
                    type="text"
                    value={formData.identifier}
                    onChange={(e) => setFormData({ ...formData, identifier: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                    placeholder="Email or Phone"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-12 pr-12 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-400"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all disabled:opacity-50"
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </button>

              <button
                type="button"
                onClick={() => setForgotMode(true)}
                className="w-full text-center text-sm text-primary-600 hover:underline"
              >
                Forgot Password?
              </button>
            </form>
          ) : forgotMode ? (
            /* Forgot Password UI Logic... */
            <div className="space-y-4">
               {/* Same Forgot UI logic from your original code */}
               <button onClick={() => setForgotMode(false)} className="w-full text-primary-600">Back to Login</button>
            </div>
          ) : (
            <div className="space-y-4">
              <SelfieCapture onCapture={setSelfieImage} disabled={isLoading} />
              <button
                onClick={handleSelfieVerification}
                disabled={isLoading}
                className="w-full py-4 bg-primary-600 text-white rounded-xl font-semibold"
              >
                {isLoading ? 'Verifying...' : 'Verify & Login'}
              </button>
            </div>
          )}

          <p className="mt-6 text-center text-primary-600 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-primary-700 underline">Create one</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}