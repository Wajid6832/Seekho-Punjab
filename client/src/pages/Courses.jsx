import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { useCartStore } from '../store/cartStore'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || '/api'

export default function Courses() {
  const [courses, setCourses] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const addToCart = useCartStore((state) => state.addToCart)
  const [searchParams] = useSearchParams()
  const searchQuery = (searchParams.get('search') || '').trim()

  useEffect(() => {
    const fetchCourses = async () => {
      setIsLoading(true)
      try {
        const params = {}
        if (searchQuery) {
          params.search = searchQuery
        }

        const res = await axios.get(`${API_URL}/courses`, { params })
        setCourses(res.data.courses || [])
      } catch (error) {
        toast.error('Unable to load courses')
      } finally {
        setIsLoading(false)
      }
    }

    fetchCourses()
  }, [searchQuery])

  return (
    <div className="min-h-screen pt-24 pb-16 bg-primary-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary-900">Courses</h1>
            <p className="mt-2 text-primary-600">
              {searchQuery
                ? `Showing results for "${searchQuery}".`
                : 'Browse available courses and add the ones you want to your cart.'}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-3xl bg-white p-12 text-center text-primary-600">Loading courses...</div>
        ) : courses.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center text-primary-600">
            {searchQuery ? `No courses found for "${searchQuery}".` : 'No courses available yet.'}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {courses.map((course) => (
              <div key={course._id} className="rounded-3xl bg-white p-6 shadow-sm">
                <img
                  src={course.thumbnail || '/placeholder-course.jpg'}
                  alt={course.title}
                  className="h-44 w-full rounded-3xl object-cover"
                />
                <div className="mt-5">
                  <h2 className="text-xl font-semibold text-primary-900">{course.title}</h2>
                  <p className="mt-2 text-sm text-primary-500 line-clamp-3">{course.subtitle || course.description}</p>
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <p className="text-lg font-semibold text-primary-900">PKR {course.discountPrice || course.price}</p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          addToCart(course)
                          toast.success('Course added to cart')
                        }}
                        className="rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link
                      to={`/course/${course._id}`}
                      className="text-primary-600 text-sm font-semibold hover:underline"
                    >
                      View Details
                    </Link>
                    <Link
                      to={`/checkout/${course._id}`}
                      className="rounded-full border border-primary-200 px-4 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-50"
                    >
                      Checkout
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
