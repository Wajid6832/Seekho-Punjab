import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import axios from 'axios'

// --- SMART PRODUCTION READY DYNAMIC API URL RESOLUTION ---
const getDynamicAPIURL = () => {
  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:5000/api'; 
  }
  return import.meta.env.VITE_API_URL || 'https://seekhopunjab.com/api';
};

const API_URL = getDynamicAPIURL();
const MASTER_ADMIN_EMAIL = (import.meta.env.VITE_MASTER_ADMIN_EMAIL || 'admin@seekhopunjab.com').trim().toLowerCase()
const isMasterAdminUser = (user) => user?.role === 'admin' && String(user?.email || '').trim().toLowerCase() === MASTER_ADMIN_EMAIL

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      initialized: false,
      requiresPasswordChange: false,

      initializeAuth: () => {
        const token = localStorage.getItem('token')
        const user = localStorage.getItem('user')
        if (token && user) {
          set({ token, user: JSON.parse(user), isAuthenticated: true, initialized: true })
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        } else {
          set({ initialized: true, requiresPasswordChange: false })
        }
      },

      login: async (identifier, password) => {
        set({ isLoading: true })
        try {
          const res = await axios.post(`${API_URL}/auth/login`, { identifier, password })

          if (res.data.requiresSelfieVerification) {
            set({ isLoading: false })
            return {
              success: true,
              requiresSelfieVerification: true,
              requiresPasswordChange: Boolean(res.data.requiresPasswordChange),
              verificationToken: res.data.verificationToken,
              user: res.data.user
            }
          }

          const { token, user } = res.data
          
          localStorage.setItem('token', token)
          localStorage.setItem('user', JSON.stringify(user))
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          set({
            token,
            user,
            isAuthenticated: true,
            initialized: true,
            isLoading: false,
            requiresPasswordChange: Boolean(res.data.requiresPasswordChange)
          })
          return { success: true }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.response?.data?.message || 'Login failed' }
        }
      },

      verifySelfieLogin: async (verificationToken, selfieImage) => {
        set({ isLoading: true })
        try {
          const res = await axios.post(`${API_URL}/auth/verify-selfie-login`, {
            verificationToken,
            selfieImage
          })

          if (res.data.success === false) {
            set({ isLoading: false })
            return {
              success: false,
              error: res.data.message,
              similarity: res.data.similarity,
              attemptsLeft: res.data.attemptsLeft,
              verificationToken: res.data.verificationToken,
              otpVerificationAvailable: Boolean(res.data.otpVerificationAvailable)
            }
          }

          const { token, user } = res.data
          localStorage.setItem('token', token)
          localStorage.setItem('user', JSON.stringify(user))
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

          set({
            token,
            user,
            isAuthenticated: true,
            initialized: true,
            isLoading: false,
            requiresPasswordChange: Boolean(res.data.requiresPasswordChange)
          })
          return { success: true }
        } catch (error) {
          set({ isLoading: false })
          return {
            success: false,
            error: error.response?.data?.message,
            similarity: error.response?.data?.similarity,
            attemptsLeft: error.response?.data?.attemptsLeft,
            verificationToken: error.response?.data?.verificationToken,
            otpVerificationAvailable: Boolean(error.response?.data?.otpVerificationAvailable)
          }
        }
      },

      requestLoginOtp: async (verificationToken) => {
        set({ isLoading: true })
        try {
          const res = await axios.post(`${API_URL}/auth/request-login-otp`, { verificationToken })
          set({ isLoading: false })
          return {
            success: true,
            otpToken: res.data.otpToken,
            message: res.data.message
          }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.response?.data?.message || 'Failed to send OTP. Please try again.' }
        }
      },

      verifyLoginOtp: async (otpToken, otp) => {
        set({ isLoading: true })
        try {
          const res = await axios.post(`${API_URL}/auth/verify-login-otp`, { otpToken, otp })
          const { token, user } = res.data

          localStorage.setItem('token', token)
          localStorage.setItem('user', JSON.stringify(user))
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

          set({
            token,
            user,
            isAuthenticated: true,
            initialized: true,
            isLoading: false,
            requiresPasswordChange: Boolean(res.data.requiresPasswordChange)
          })
          return { success: true }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.response?.data?.message || 'Invalid OTP' }
        }
      },

      requestSignupOtp: async (name, email, phone, password, selfieImage) => {
        set({ isLoading: true })
        try {
          const res = await axios.post(`${API_URL}/auth/register/request-otp`, {
            name,
            email,
            phone,
            password,
            selfieImage
          })

          set({ isLoading: false })
          return {
            success: true,
            otpToken: res.data.otpToken,
            message: res.data.message,
            debugOtp: res.data.debugOtp
          }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.response?.data?.message || 'Failed to send OTP' }
        }
      },

      verifySignupOtp: async (otpToken, otp) => {
        set({ isLoading: true })
        try {
          const res = await axios.post(`${API_URL}/auth/register/verify-otp`, { otpToken, otp })
          const { token, user } = res.data
          
          localStorage.setItem('token', token)
          localStorage.setItem('user', JSON.stringify(user))
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          set({ token, user, isAuthenticated: true, initialized: true, isLoading: false })
          return { success: true }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.response?.data?.message || 'Invalid registration OTP' }
        }
      },

      requestPasswordResetOtp: async (identifier) => {
        set({ isLoading: true })
        try {
          const res = await axios.post(`${API_URL}/auth/forgot-password/request-otp`, { identifier })
          set({ isLoading: false })
          return {
            success: true,
            otpToken: res.data.otpToken,
            message: res.data.message,
            debugOtp: res.data.debugOtp
          }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.response?.data?.message || 'Failed to request reset OTP' }
        }
      },

      verifyPasswordResetOtp: async (otpToken, otp, newPassword) => {
        set({ isLoading: true })
        try {
          const res = await axios.post(`${API_URL}/auth/forgot-password/verify-otp`, {
            otpToken,
            otp,
            newPassword
          })
          set({ isLoading: false })
          return { success: true, message: res.data.message }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.response?.data?.message || 'Failed to reset password' }
        }
      },

      updateProfile: async (updates) => {
        set({ isLoading: true })
        try {
          const res = await axios.put(`${API_URL}/users/me`, updates)
          const user = res.data
          localStorage.setItem('user', JSON.stringify(user))
          set({ user, isLoading: false, isAuthenticated: true })
          return { success: true, user }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.response?.data?.message || 'Update failed' }
        }
      },

      changePassword: async (currentPassword, newPassword) => {
        set({ isLoading: true })
        try {
          await axios.put(`${API_URL}/users/me/change-password`, { currentPassword, newPassword })
          set({ isLoading: false, requiresPasswordChange: false })
          return { success: true }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.response?.data?.message || 'Password change failed' }
        }
      },

      socialLogin: (token, user) => {
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        set({ token, user, isAuthenticated: true, initialized: true })
      },

      logout: () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        delete axios.defaults.headers.common['Authorization']
        set({ token: null, user: null, isAuthenticated: false, initialized: true, requiresPasswordChange: false })
      },

      isAdmin: () => isMasterAdminUser(get().user)
    }),
    {
      name: 'auth-storage'
    }
  )
)