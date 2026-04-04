import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || '/api'
const getCourseId = (course) => course?._id || course?.id || ''

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      addToCart: (course) => {
        const courseId = getCourseId(course)
        if (!courseId) return
        const normalizedCourse = { ...course, _id: courseId }
        const exists = get().items.find((item) => getCourseId(item) === courseId)
        if (exists) return
        set((state) => ({ items: [...state.items, normalizedCourse] }))
      },
      removeFromCart: (courseId) => {
        set((state) => ({ items: state.items.filter((item) => getCourseId(item) !== courseId) }))
      },
      clearCart: () => set({ items: [] }),
      getTotal: () => get().items.reduce((sum, item) => sum + (item.discountPrice || item.price || 0), 0),
      getCount: () => get().items.length,
      syncCartItems: async () => {
        try {
          const res = await axios.get(`${API_URL}/courses`, {
            params: { page: 1, limit: 1000 }
          })
          const courses = Array.isArray(res.data?.courses) ? res.data.courses : []
          const validIds = new Set(courses.map((course) => getCourseId(course)).filter(Boolean))
          const items = get().items
          const filteredItems = items.filter((item) => validIds.has(getCourseId(item)))
          const removedCount = items.length - filteredItems.length

          if (removedCount > 0) {
            set({ items: filteredItems })
          }

          return { success: true, removedCount }
        } catch (error) {
          return { success: false, removedCount: 0 }
        }
      }
    }),
    {
      name: 'cart-storage'
    }
  )
)
