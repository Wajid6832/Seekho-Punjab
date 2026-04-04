import { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { Trash2, ShoppingCart } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Cart() {
  const items = useCartStore((state) => state.items)
  const removeFromCart = useCartStore((state) => state.removeFromCart)
  const clearCart = useCartStore((state) => state.clearCart)
  const getTotal = useCartStore((state) => state.getTotal)
  const syncCartItems = useCartStore((state) => state.syncCartItems)
  const navigate = useNavigate()

  useEffect(() => {
    const syncCart = async () => {
      const result = await syncCartItems()
      if (result.success && result.removedCount > 0) {
        toast('Unavailable courses were removed from your cart.')
      }
    }

    syncCart()
  }, [syncCartItems])

  return (
    <div className="min-h-screen pt-24 pb-16 bg-primary-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary-900">Your Cart</h1>
            <p className="mt-2 text-primary-600">Review your selected courses before checkout.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={clearCart}
              disabled={items.length === 0}
              className="rounded-full border border-primary-300 px-5 py-3 text-sm font-semibold text-primary-700 hover:bg-primary-100 disabled:opacity-50"
            >
              Clear Cart
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-primary-200 bg-white p-12 text-center">
            <ShoppingCart className="mx-auto h-12 w-12 text-primary-400" />
            <h2 className="mt-6 text-xl font-semibold text-primary-900">Your cart is empty</h2>
            <p className="mt-2 text-primary-600">Add courses to the cart and come back here to checkout.</p>
            <Link
              to="/courses"
              className="inline-flex mt-6 rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-700"
            >
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {items.map((course) => (
              <div key={course._id || course.id} className="rounded-3xl bg-white p-6 shadow-sm flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-4">
                  <img
                    src={course.thumbnail || '/placeholder-course.jpg'}
                    alt={course.title}
                    className="w-28 h-20 rounded-2xl object-cover"
                  />
                  <div>
                    <h3 className="text-lg font-semibold text-primary-900">{course.title}</h3>
                    <p className="text-sm text-primary-500 mt-1 line-clamp-2">{course.subtitle || course.description}</p>
                    <p className="mt-3 text-sm font-semibold text-primary-700">PKR {course.discountPrice || course.price}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 items-center">
                  <Link
                    to={`/checkout/${course._id || course.id}`}
                    className="rounded-full bg-primary-600 px-5 py-3 text-sm font-semibold text-white hover:bg-primary-700"
                  >
                    Checkout
                  </Link>
                  <button
                    onClick={() => removeFromCart(course._id || course.id)}
                    className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" /> Remove
                  </button>
                </div>
              </div>
            ))}

            <div className="rounded-3xl bg-white p-6 shadow-sm flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm text-primary-500">Total</p>
                <p className="text-3xl font-bold text-primary-900">PKR {getTotal()}</p>
              </div>
              <button
                onClick={() => navigate(`/checkout/${items[0]._id || items[0].id}`)}
                className="rounded-full bg-primary-600 px-6 py-4 text-sm font-semibold text-white hover:bg-primary-700"
              >
                Checkout first item
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
