import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, Chrome, ShieldAlert, ArrowLeft, ShieldCheck } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import SelfieCapture from '../components/SelfieCapture'
import toast from 'react-hot-toast'

const initialFormData = { identifier: '', password: '' }
const initialForgotData = {
  identifier: '',
  otp: '',
  newPassword: '',
  confirmPassword: ''
}

const decodeJwtPayload = (token) => {
  try {
    if (!token || typeof token !== 'string') return null
    const payload = token.split('.')[1]
    if (!payload) return null

    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = `${base64}${'='.repeat((4 - (base64.length % 4)) % 4)}`
    return JSON.parse(window.atob(padded))
  } catch {
    return null
  }
}

export default function Login() {
  const [formData, setFormData] = useState(initialFormData)
  const [forgotMode, setForgotMode] = useState(false)
  const [forgotStep, setForgotStep] = useState(1)
  const [forgotData, setForgotData] = useState(initialForgotData)
  const [forgotOtpToken, setForgotOtpToken] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [verificationToken, setVerificationToken] = useState('')
  const [selfieImage, setSelfieImage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [pendingPasswordChange, setPendingPasswordChange] = useState(false)
  const [loginOtpAvailable, setLoginOtpAvailable] = useState(false)
  const [selfieAttemptsLeft, setSelfieAttemptsLeft] = useState(null)
  const [loginOtpRequested, setLoginOtpRequested] = useState(false)
  const [loginOtpToken, setLoginOtpToken] = useState('')
  const [loginOtp, setLoginOtp] = useState('')
  const [loginOtpHint, setLoginOtpHint] = useState('')
  const navigate = useNavigate()

  const login = useAuthStore(state => state.login)
  const verifySelfieLogin = useAuthStore(state => state.verifySelfieLogin)
  const requestLoginOtp = useAuthStore(state => state.requestLoginOtp)
  const verifyLoginOtp = useAuthStore(state => state.verifyLoginOtp)
  const requestPasswordResetOtp = useAuthStore(state => state.requestPasswordResetOtp)
  const verifyPasswordResetOtp = useAuthStore(state => state.verifyPasswordResetOtp)

  const getSelfieFailureCount = (token) => {
    const decoded = decodeJwtPayload(token)
    return Number(decoded?.selfieFailureCount || 0)
  }

  const resetLoginFlow = () => {
    setVerificationToken('')
    setSelfieImage('')
    setLoginOtpAvailable(false)
    setSelfieAttemptsLeft(null)
    setLoginOtpRequested(false)
    setLoginOtpToken('')
    setLoginOtp('')
    setLoginOtpHint('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    const result = await login(formData.identifier, formData.password)

    if (result.success && result.requiresSelfieVerification) {
      setVerificationToken(result.verificationToken)
      setPendingPasswordChange(Boolean(result.requiresPasswordChange))
      setLoginOtpAvailable(false)
      setSelfieAttemptsLeft(null)
      setLoginOtpRequested(false)
      setLoginOtpToken('')
      setLoginOtp('')
      setLoginOtpHint('')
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

  const handleSocialLogin = (provider) => {
    const isLocal = window.location.origin.includes('localhost')
    const backendBase = isLocal ? 'http://localhost:5000' : window.location.origin
    window.location.href = `${backendBase}/api/auth/${provider}`
  }

  const handleSelfieVerification = async () => {
    if (!selfieImage) {
      toast.error('Please capture your selfie')
      return
    }

    setIsLoading(true)
    
    try {
      const result = await verifySelfieLogin(verificationToken, selfieImage)

      if (result && result.success) {
        if (pendingPasswordChange) {
          toast('Please change the master password from Dashboard for security.')
        }
        toast.success('Selfie verified. Welcome back!')
        resetLoginFlow()
        navigate('/dashboard')
      } else {
        handleFailedAttempt(result)
      }
    } catch (error) {
      handleFailedAttempt(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFailedAttempt = (result) => {
    const currentAttempts = typeof selfieAttemptsLeft === 'number' ? selfieAttemptsLeft : 3
    const nextAttemptsLeft = result && typeof result.attemptsLeft === 'number' 
      ? result.attemptsLeft 
      : Math.max(currentAttempts - 1, 0)

    setSelfieAttemptsLeft(nextAttemptsLeft)

    if (result && result.verificationToken) {
      setVerificationToken(result.verificationToken)
    }

    if (nextAttemptsLeft === 0 || (result && result.otpVerificationAvailable)) {
      setLoginOtpAvailable(true)
      setLoginOtpHint('Selfie verification locked. Please use OTP sent to your registered email.')
      toast.error('Selfie verification failed 3 times. Please login via OTP.')
    } else {
      const errMsg = result?.error || 'Selfie verification failed.'
      toast.error(`${errMsg} ${nextAttemptsLeft} attempts left.`)
    }
  }

  const handleSendLoginOtp = async () => {
    if (!verificationToken) {
      toast.error('Login session expired. Please sign in again.')
      return
    }

    setIsLoading(true)
    const result = await requestLoginOtp(verificationToken)

    if (result.success) {
      setLoginOtpRequested(true)
      setLoginOtpToken(result.otpToken)
      setLoginOtpAvailable(true)
      setLoginOtpHint('An OTP security code has been sent to your registered email address.')
      toast.success(result.message || 'OTP sent successfully to email!')
    } else {
      toast.error(result.error || 'Failed to send OTP. Please check backend configuration.');
    }

    setIsLoading(false)
  }

  const handleLoginOtpVerify = async (e) => {
    e.preventDefault()

    if (!loginOtp.trim()) {
      toast.error('OTP is required')
      return
    }

    setIsLoading(true)
    const result = await verifyLoginOtp(loginOtpToken, loginOtp)

    if (result.success) {
      if (pendingPasswordChange) {
        toast('Please change the master password from Dashboard for security.')
      }
      toast.success('Email OTP verified. Welcome back!')
      resetLoginFlow()
      navigate('/dashboard')
    } else {
      toast.error(result.error || 'Invalid OTP')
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
      setForgotData(initialForgotData)
    } else {
      toast.error(result.error || 'Failed to reset password')
    }

    setIsLoading(false)
  }

  const showLoginForm = !verificationToken && !forgotMode
  const showSelfieFlow = Boolean(verificationToken) && !forgotMode
  
  const isSelfieBlocked = 
    loginOtpAvailable || 
    selfieAttemptsLeft === 0 || 
    getSelfieFailureCount(verificationToken) >= 3;

  return (
    <div className="min-h-screen pt-20 pb-12 flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-primary-900 mb-2">Welcome Back</h1>
            <p className="text-primary-600">Continue your learning journey</p>
          </div>

          <div className="mb-6 rounded-2xl border border-primary-200 bg-primary-50 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-primary-600" />
              <p className="text-sm text-primary-700">
                If selfie verification fails 3 times, you can also log in using OTP verification sent directly to your registered email address.
              </p>
            </div>
          </div>

          {showLoginForm && (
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
                  <span className="px-4 bg-white text-primary-500">Or email</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-primary-700 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
                    <input
                      type="text"
                      value={formData.identifier}
                      onChange={(e) => setFormData({ ...formData, identifier: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                      placeholder="Email"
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
            </>
          )}

          {showSelfieFlow && (
            <div className="space-y-4">
              {isSelfieBlocked ? (
                <div className="rounded-2xl border-2 border-primary-300 bg-primary-50 p-5 shadow-sm space-y-4">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-primary-600 mt-0.5" />
                    <div>
                      <h2 className="font-semibold text-primary-900">Selfie Verification Locked</h2>
                      <p className="mt-1 text-sm text-primary-600">
                        Maximum attempts reached. Please verify your identity using email OTP code security.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSendLoginOtp}
                    disabled={isLoading && !loginOtpRequested}
                    className="w-full py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all disabled:opacity-50 text-center"
                  >
                    {isLoading && !loginOtpRequested ? 'Sending...' : loginOtpRequested ? 'OTP Triggered (Check Email)' : 'Send OTP to Email'}
                  </button>

                  {loginOtpRequested && (
                    <motion.form 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onSubmit={handleLoginOtpVerify} 
                      className="space-y-4 pt-2 border-t border-primary-200"
                    >
                      <div>
                        <label className="block text-sm font-medium text-primary-700 mb-1.5">Enter OTP Code</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={loginOtp}
                          onChange={(e) => setLoginOtp(e.target.value)}
                          className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none tracking-wider text-center font-bold text-lg"
                          placeholder="000000"
                          maxLength={6}
                          required
                        />
                        {loginOtpHint && (
                          <p className="mt-2 text-xs font-semibold text-center text-green-700">{loginOtpHint}</p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-4 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all disabled:opacity-50"
                      >
                        {isLoading ? 'Verifying...' : 'Verify OTP & Login'}
                      </button>
                    </motion.form>
                  )}
                </div>
              ) : (
                <>
                  <div className="rounded-2xl border border-primary-200 bg-primary-50 p-4">
                    <div className="flex items-start gap-3">
                      <ShieldAlert className="w-5 h-5 text-primary-600 mt-0.5" />
                      <div>
                        <h2 className="font-semibold text-primary-900">Selfie verification required</h2>
                        <p className="mt-1 text-sm text-primary-600">
                          Capture your face properly to sync secure profile access.
                        </p>
                        <p className="mt-2 text-xs font-medium text-primary-700">
                          {typeof selfieAttemptsLeft === 'number' ? `${selfieAttemptsLeft} attempts left.` : 'Maximum 3 attempts allowed.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <SelfieCapture onCapture={setSelfieImage} disabled={isLoading} />

                  <button
                    type="button"
                    onClick={handleSelfieVerification}
                    disabled={isLoading}
                    className="w-full py-4 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all disabled:opacity-50"
                  >
                    {isLoading ? 'Verifying...' : 'Verify & Login'}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={resetLoginFlow}
                className="w-full text-sm font-medium text-primary-600 hover:underline mt-2 text-center"
              >
                Cancel & Go Back
              </button>
            </div>
          )}

          {forgotMode && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => { setForgotMode(false); setForgotStep(1); setForgotData(initialForgotData); }}
                className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 hover:underline"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Login
              </button>

              {forgotStep === 1 ? (
                <form onSubmit={handleRequestResetOtp} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-primary-700 mb-2">Registered Email Address</label>
                    <input
                      type="text"
                      value={forgotData.identifier}
                      onChange={(e) => setForgotData({ ...forgotData, identifier: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                  <button type="submit" disabled={isLoading} className="w-full py-4 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700">
                    {isLoading ? 'Sending...' : 'Send Reset OTP'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={forgotData.otp}
                    onChange={(e) => setForgotData({ ...forgotData, otp: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl text-center font-bold text-lg"
                    required
                  />
                  <input
                    type="password"
                    placeholder="New Password (min 8 chars)"
                    value={forgotData.newPassword}
                    onChange={(e) => setForgotData({ ...forgotData, newPassword: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl"
                    required
                  />
                  <input
                    type="password"
                    placeholder="Confirm New Password"
                    value={forgotData.confirmPassword}
                    onChange={(e) => setForgotData({ ...forgotData, confirmPassword: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl"
                    required
                  />
                  <button type="submit" disabled={isLoading} className="w-full py-4 bg-primary-600 text-white rounded-xl font-semibold">
                    {isLoading ? 'Resetting...' : 'Update Password'}
                  </button>
                </form>
              )}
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