import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import axios from 'axios'

const API_URL = 'http://localhost:5000/api'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      initialized: false,

      initializeAuth: () => {
        const token = localStorage.getItem('token')
        const user = localStorage.getItem('user')
        if (token && user) {
          set({ token, user: JSON.parse(user), isAuthenticated: true, initialized: true })
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        } else {
          set({ initialized: true })
        }
      },

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const res = await axios.post(`${API_URL}/auth/login`, { email, password })

          if (res.data.requiresSelfieVerification) {
            set({ isLoading: false })
            return {
              success: true,
              requiresSelfieVerification: true,
              verificationToken: res.data.verificationToken,
              user: res.data.user
            }
          }

          const { token, user } = res.data
          
          localStorage.setItem('token', token)
          localStorage.setItem('user', JSON.stringify(user))
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          set({ token, user, isAuthenticated: true, initialized: true, isLoading: false })
          return { success: true }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.response?.data?.message }
        }
      },

      verifySelfieLogin: async (verificationToken, selfieImage) => {
        set({ isLoading: true })
        try {
          const res = await axios.post(`${API_URL}/auth/verify-selfie-login`, {
            verificationToken,
            selfieImage
          })

          const { token, user } = res.data
          localStorage.setItem('token', token)
          localStorage.setItem('user', JSON.stringify(user))
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

          set({ token, user, isAuthenticated: true, initialized: true, isLoading: false })
          return { success: true }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.response?.data?.message }
        }
      },

      register: async (name, email, password, selfieImage) => {
        set({ isLoading: true })
        try {
          const res = await axios.post(`${API_URL}/auth/register`, { name, email, password, selfieImage })
          const { token, user } = res.data
          
          localStorage.setItem('token', token)
          localStorage.setItem('user', JSON.stringify(user))
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          set({ token, user, isAuthenticated: true, initialized: true, isLoading: false })
          return { success: true }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.response?.data?.message }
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
          return { success: false, error: error.response?.data?.message }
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
        set({ token: null, user: null, isAuthenticated: false, initialized: true })
      },

      isAdmin: () => get().user?.role === 'admin'
    }),
    {
      name: 'auth-storage'
    }
  )
)
