import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import { ArrowLeft, Star, Layers, PlayCircle, User, Lock, Unlock } from 'lucide-react'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || '/api'

const formatDuration = (minutes) => {
  if (!minutes) return '0m'
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours > 0 ? `${hours}h ` : ''}${mins}m`
}

const getLectureKey = (lecture, fallback = '') => {
  if (!lecture) return fallback
  return lecture._id || `${lecture.title}-${lecture.order}-${fallback}`
}

export default function CourseDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [selectedLecture, setSelectedLecture] = useState(null)
  const [hasFullAccess, setHasFullAccess] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isAccessLoading, setIsAccessLoading] = useState(true)
  const addToCart = useCartStore((state) => state.addToCart)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await axios.get(`${API_URL}/courses/${id}`)
        setCourse(res.data)
      } catch (error) {
        toast.error('Course not found')
        navigate('/courses')
      } finally {
        setIsLoading(false)
      }
    }

    fetchCourse()
  }, [id, navigate])

  useEffect(() => {
    const checkAccess = async () => {
      if (!isAuthenticated) {
        setHasFullAccess(false)
        setIsAccessLoading(false)
        return
      }

      try {
        const res = await axios.get(`${API_URL}/courses/${id}/check-access`)
        setHasFullAccess(Boolean(res.data?.hasAccess))
      } catch (error) {
        setHasFullAccess(false)
      } finally {
        setIsAccessLoading(false)
      }
    }

    checkAccess()
  }, [id, isAuthenticated])

  const allLectures = useMemo(() => {
    if (!course?.sections?.length) return []
    return course.sections.flatMap((section) => section.lectures || [])
  }, [course])

  const firstLecture = allLectures[0] || null
  const firstLectureKey = firstLecture ? getLectureKey(firstLecture, 'first') : ''

  const isLectureUnlocked = (lecture, fallback = '') => {
    if (!lecture) return false
    if (hasFullAccess) return true
    if (lecture.isPreview) return true
    if (!isAuthenticated) return false
    return getLectureKey(lecture, fallback) === firstLectureKey
  }

  useEffect(() => {
    if (!course) return

    const previewLecture = allLectures.find((lecture) => lecture.isPreview)
    if (hasFullAccess) {
      setSelectedLecture(firstLecture || null)
      return
    }

    if (isAuthenticated) {
      setSelectedLecture(firstLecture || null)
      return
    }

    setSelectedLecture(previewLecture || null)
  }, [course, allLectures, firstLecture, hasFullAccess, isAuthenticated])

  const getYouTubeEmbedUrl = (url) => {
    if (!url) return null
    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
    return ytMatch ? `https://www.youtube.com/embed/${ytMatch[1]}` : null
  }

  const renderVideoPlayer = (lecture) => {
    if (!lecture) {
      return (
        <div className="h-80 rounded-3xl bg-primary-50 flex items-center justify-center text-primary-500">
          {isAuthenticated ? 'Select a lecture from the list' : 'Login to continue'}
        </div>
      )
    }

    if (!isLectureUnlocked(lecture, 'player')) {
      return (
        <div className="h-80 rounded-3xl bg-primary-50 border border-primary-200 flex flex-col items-center justify-center text-center px-6">
          <Lock className="w-8 h-8 text-primary-500 mb-3" />
          <h3 className="text-lg font-semibold text-primary-900 mb-2">Lecture Locked</h3>
          <p className="text-primary-600 max-w-md">
            Purchase this course to view all lessons.
          </p>
        </div>
      )
    }

    const embedUrl = getYouTubeEmbedUrl(lecture.videoUrl)
    if (embedUrl) {
      return (
        <div className="relative overflow-hidden rounded-3xl bg-black" style={{ paddingTop: '56.25%' }}>
          <iframe
            src={embedUrl}
            title="YouTube lecture"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
          />
        </div>
      )
    }

    return (
      <video controls className="w-full h-80 rounded-3xl bg-black">
        <source src={lecture.videoUrl} />
        Your browser does not support the video tag.
      </video>
    )
  }

  const handleLectureClick = (lecture, fallback = '') => {
    if (!isLectureUnlocked(lecture, fallback)) {
      toast.error('This lecture is locked. Complete purchase for full lessons.')
      return
    }

    setSelectedLecture(lecture)
  }

  if (isLoading || isAccessLoading) {
    return <div className="pt-32 text-center">Loading course...</div>
  }

  if (!course) {
    return null
  }

  const instructorDisplayName = course.instructorName || course.instructor?.name || 'Instructor'
  const instructorDisplayAvatar = course.instructorAvatar || course.instructor?.avatar || ''
  const instructorDisplayBio = course.instructor?.bio || ''

  return (
    <div className="min-h-screen pt-24 pb-16 bg-primary-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-800 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Courses
        </button>

        <div className="grid gap-10 xl:grid-cols-[2fr_1fr]">
          <div className="space-y-10">
            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] items-center">
                <div>
                  <p className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-2 text-sm font-medium text-primary-700 mb-4">
                    {course.category || 'General'}
                  </p>
                  <h1 className="text-4xl font-bold text-primary-900 leading-tight">{course.title}</h1>
                  <p className="mt-4 text-lg text-primary-600">{course.subtitle || course.description}</p>

                  <div className="mt-6 flex flex-wrap gap-3 text-sm text-primary-500">
                    <span className="rounded-full bg-primary-50 px-4 py-2">{course.level || 'Beginner'}</span>
                    <span className="rounded-full bg-primary-50 px-4 py-2">{course.language || 'Urdu'}</span>
                    <span className="rounded-full bg-primary-50 px-4 py-2">{course.totalStudents || 0} students</span>
                    <span className="rounded-full bg-primary-50 px-4 py-2">{course.totalLectures || 0} lectures</span>
                    <span className={`rounded-full px-4 py-2 ${hasFullAccess ? 'bg-green-100 text-green-700' : 'bg-primary-100 text-primary-700'}`}>
                      {hasFullAccess ? 'Full Course Access' : isAuthenticated ? 'Single Lecture Access' : 'Login Required'}
                    </span>
                  </div>
                </div>

                <div className="rounded-3xl bg-primary-50 p-6">
                  <img
                    src={course.thumbnail || '/placeholder-course.jpg'}
                    alt={course.title}
                    className="h-56 w-full rounded-3xl object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-2xl font-semibold text-primary-900">Lecture Player</h2>
                  <p className="text-sm text-primary-500">Content access depends on login and purchase state.</p>
                </div>
                {selectedLecture && (
                  <span className="rounded-full bg-primary-50 px-3 py-1 text-sm text-primary-700">
                    {selectedLecture.title}
                  </span>
                )}
              </div>
              {renderVideoPlayer(selectedLecture)}
            </div>

            <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
              <div className="space-y-6">
                <section className="rounded-3xl bg-white p-8 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="text-sm uppercase tracking-[0.2em] text-primary-500">Course overview</span>
                      <h2 className="mt-3 text-2xl font-semibold text-primary-900">What you'll learn</h2>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-primary-500">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span>{course.averageRating?.toFixed(1) || '0.0'}</span>
                      <span>({course.ratings?.length || 0} reviews)</span>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {(course.whatYouWillLearn?.length > 0 ? course.whatYouWillLearn : ['Learn the course basics', 'Build real projects', 'Gain hands-on experience']).map((item, idx) => (
                      <div key={idx} className="rounded-2xl bg-primary-50 px-4 py-3 text-sm text-primary-700">
                        • {item}
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-3xl bg-white p-8 shadow-sm">
                  <h2 className="text-2xl font-semibold text-primary-900">Course description</h2>
                  <p className="mt-4 text-primary-600 leading-relaxed">{course.description}</p>
                </section>

                <section className="rounded-3xl bg-white p-8 shadow-sm">
                  <h2 className="text-2xl font-semibold text-primary-900">Curriculum</h2>
                  <p className="mt-3 text-sm text-primary-500">{course.sections?.length || 0} sections · {course.totalLectures || 0} lectures · {formatDuration(course.totalDuration)}</p>
                  <div className="mt-6 space-y-4">
                    {course.sections?.length > 0 ? (
                      course.sections.map((section, sectionIndex) => (
                        <div key={section._id || section.title} className="rounded-3xl bg-primary-50 p-5">
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <h3 className="font-semibold text-primary-900">{section.title}</h3>
                              <p className="text-sm text-primary-500">{section.lectures?.length || 0} lectures</p>
                            </div>
                            <span className="text-sm text-primary-500">{section.order || ''}</span>
                          </div>
                          {section.lectures?.length > 0 && (
                            <ul className="mt-4 space-y-2 text-sm text-primary-600">
                              {section.lectures.map((lecture, index) => {
                                const fallback = `${sectionIndex}-${index}`
                                const unlocked = isLectureUnlocked(lecture, fallback)

                                return (
                                  <li
                                    key={getLectureKey(lecture, fallback)}
                                    className={`flex items-center justify-between gap-3 rounded-2xl px-3 py-2 transition-colors ${unlocked ? 'hover:bg-primary-100' : 'bg-primary-100/70'}`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => handleLectureClick(lecture, fallback)}
                                      className={`text-left font-medium ${unlocked ? 'text-primary-900' : 'text-primary-500'}`}
                                    >
                                      {lecture.title}
                                    </button>
                                    <div className="flex items-center gap-2 text-xs">
                                      <span className="text-primary-500">{lecture.duration || 0}m</span>
                                      {unlocked ? (
                                        <Unlock className="w-4 h-4 text-green-600" />
                                      ) : (
                                        <Lock className="w-4 h-4 text-primary-500" />
                                      )}
                                    </div>
                                  </li>
                                )
                              })}
                            </ul>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="rounded-3xl bg-primary-50 p-5 text-primary-600">
                        No curriculum available yet. Add sections and lectures to display course content.
                      </div>
                    )}
                  </div>
                </section>

                <section className="rounded-3xl bg-white p-8 shadow-sm">
                  <h2 className="text-2xl font-semibold text-primary-900">Course requirements</h2>
                  <ul className="mt-4 space-y-3 text-primary-600">
                    {(course.requirements?.length > 0 ? course.requirements : ['A computer', 'A willingness to learn', 'Basic internet access']).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="mt-1 text-primary-500">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-3xl bg-white p-8 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-semibold text-primary-900">Student reviews</h2>
                      <p className="text-sm text-primary-500">{(reviews?.length || course.ratings?.length) || 0} reviews</p>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3 py-2 text-sm font-medium text-primary-700">
                      <Star className="w-4 h-4 text-yellow-500" />
                      {course.averageRating?.toFixed(1) || '0.0'}
                    </div>
                  </div>

                  <div className="mt-6 space-y-5">
                    {reviews && reviews.length > 0 ? (
                      reviews.map((t, idx) => (
                        <div key={idx} className="rounded-3xl bg-primary-50 p-5">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-primary-900">{t.user?.name || t.name || 'Student'}</p>
                              <p className="text-xs text-primary-500">{new Date(t.createdAt).toLocaleDateString()}</p>
                            </div>
                            <span className="inline-flex items-center gap-1 text-sm font-semibold text-yellow-500">
                              <Star className="w-4 h-4" />
                              {t.rating || 5}
                            </span>
                          </div>
                          <p className="mt-3 text-primary-600">{t.feedback || t.review || t.impact || 'Excellent course!'}</p>
                        </div>
                      ))
                    ) : course.ratings?.length > 0 ? (
                      course.ratings.slice(0, 4).map((rating, idx) => (
                        <div key={idx} className="rounded-3xl bg-primary-50 p-5">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-primary-900">{rating.user?.name || 'Student'}</p>
                              <p className="text-xs text-primary-500">{new Date(rating.createdAt).toLocaleDateString()}</p>
                            </div>
                            <span className="inline-flex items-center gap-1 text-sm font-semibold text-yellow-500">
                              <Star className="w-4 h-4" />
                              {rating.rating || 0}
                            </span>
                          </div>
                          <p className="mt-3 text-primary-600">{rating.review || 'Great course!'}</p>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-3xl bg-primary-50 p-5 text-primary-600">
                        No reviews yet. Be the first student to review this course.
                      </div>
                    )}
                  </div>
                </section>
              </div>

              <aside className="space-y-6">
                <div className="rounded-3xl bg-white p-8 shadow-sm">
                  <div className="flex items-center gap-4">
                    {instructorDisplayAvatar ? (
                      <img
                        src={instructorDisplayAvatar}
                        alt={instructorDisplayName}
                        className="h-16 w-16 rounded-3xl object-cover border border-primary-200"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary-100 text-primary-700 text-xl font-bold">
                        {instructorDisplayName?.[0] || 'I'}
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-primary-500">Instructor</p>
                      <h3 className="text-lg font-semibold text-primary-900">{instructorDisplayName}</h3>
                    </div>
                  </div>
                  {instructorDisplayBio && (
                    <p className="mt-4 text-sm text-primary-600">{instructorDisplayBio}</p>
                  )}
                  <div className="mt-6 grid gap-3">
                    <div className="rounded-2xl bg-primary-50 px-4 py-3 text-sm text-primary-700">
                      <span className="font-semibold">{course.totalStudents || 0}</span> students
                    </div>
                    <div className="rounded-2xl bg-primary-50 px-4 py-3 text-sm text-primary-700">
                      <span className="font-semibold">{course.averageRating?.toFixed(1) || '0.0'}</span> average rating
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-8 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm text-primary-500">Price</p>
                      {course.discountPrice && course.discountPrice < course.price ? (
                        <div className="space-y-1">
                          <div className="text-sm text-primary-400 line-through">PKR {course.price}</div>
                          <div className="text-3xl font-bold text-primary-900">PKR {course.discountPrice}</div>
                        </div>
                      ) : (
                        <div className="text-3xl font-bold text-primary-900">PKR {course.price}</div>
                      )}
                    </div>
                  </div>
                  <div className="mt-8 space-y-3">
                    <button
                      onClick={() => {
                        addToCart(course)
                        toast.success('Course added to cart')
                      }}
                      className="w-full rounded-full bg-primary-600 px-6 py-4 text-sm font-semibold text-white hover:bg-primary-700"
                    >
                      Add to Cart
                    </button>
                    <Link
                      to={`/checkout/${course._id}`}
                      className="w-full inline-flex items-center justify-center rounded-full border border-primary-200 px-6 py-4 text-sm font-semibold text-primary-700 hover:bg-primary-50"
                    >
                      Checkout Now
                    </Link>
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-8 shadow-sm">
                  <h2 className="text-lg font-semibold text-primary-900">Course highlights</h2>
                  <ul className="mt-4 space-y-3 text-primary-600">
                    <li className="flex items-center gap-3">
                      <PlayCircle className="w-5 h-5 text-primary-500" />
                      <span>{formatDuration(course.totalDuration)} total duration</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Layers className="w-5 h-5 text-primary-500" />
                      <span>{course.totalLectures || 0} lectures</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <User className="w-5 h-5 text-primary-500" />
                      <span>{course.totalStudents || 0} enrolled</span>
                    </li>
                  </ul>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
