import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      addToCart: (course) => {
        const exists = get().items.find((item) => item._id === course._id)
        if (exists) return
        set((state) => ({ items: [...state.items, course] }))
      },
      removeFromCart: (courseId) => {
        set((state) => ({ items: state.items.filter((item) => item._id !== courseId) }))
      },
      clearCart: () => set({ items: [] }),
      getTotal: () => get().items.reduce((sum, item) => sum + (item.discountPrice || item.price || 0), 0),
      getCount: () => get().items.length
    }),
    {
      name: 'cart-storage'
    }
  )
)
