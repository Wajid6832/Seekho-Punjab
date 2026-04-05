import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Play, Star, Users, Award, BookOpen, CheckCircle, ArrowRight, Sparkles, Quote, ChevronLeft, ChevronRight, X } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import Chatbot from '../components/Chatbot'

const API_URL = import.meta.env.VITE_API_URL || '/api'
const TESTIMONIAL_TARGET_COUNT = 7
const HOME_STATS_ANIMATION_KEY = 'home_stats_animation_seen'
const FINAL_STATS = {
  students: '1000+',
  courses: '50+',
  instructors: '10+',
  rating: '4.9'
}
const INITIAL_STATS = {
  students: '0+',
  courses: '0+',
  instructors: '0+',
  rating: '0.0'
}
const STATS_ANIMATION_CONFIG = [
  { key: 'students', target: 1000, decimals: 0, suffix: '+' },
  { key: 'courses', target: 50, decimals: 0, suffix: '+' },
  { key: 'instructors', target: 10, decimals: 0, suffix: '+' },
  { key: 'rating', target: 4.9, decimals: 1, suffix: '' }
]
const COMPLETED_COURSE_LIST = [
  '100 Days of Code: Python Pro Bootcamp',
  'The Complete JavaScript Course',
  'The Web Developer Bootcamp',
  'React - The Complete Guide',
  'Java Programming Masterclass',
  'Machine Learning A-Z: AI, Python & R',
  'Python for Data Science & Machine Learning Bootcamp',
  'The Data Science Course: Complete Bootcamp',
  'Hands-On Artificial Neural Networks',
  'UI/UX Design Fundamentals',
  'Digital Marketing Mastery',
  'Freelancing for Beginners',
  'Graphic Design with Canva',
  'Advanced React Projects',
  'Node.js API Development',
  'Cyber Security Basics'
]
const HOT_NOW_COURSES = [
  {
    title: 'Business Development Course',
    description: 'Learn client acquisition, sales strategy, communication, and growth planning.',
    search: 'Business Development'
  },
  {
    title: 'Internship Preparation Course',
    description: 'Prepare for internship opportunities with CV, interview, and practical workplace skills.',
    search: 'Internship'
  }
]

const HOT_NOW_DISCOUNT_SECONDS = 120
const HOME_POPUP_VISIT_TARGET = 3
const CERTIFICATION_HIGHLIGHTS = [
  {
    title: 'Industry-Ready Certificates',
    description: 'Receive completion certificates designed to showcase practical skills for jobs, freelancing profiles, and client proposals.',
    badge: 'Verified'
  },
  {
    title: 'Shareable Achievement Proof',
    description: 'Add your certifications to LinkedIn, portfolios, and CVs to make your progress visible and credible.',
    badge: 'Portfolio Boost'
  },
  {
    title: 'Skill-Focused Recognition',
    description: 'Each certificate reflects the exact learning path you completed, so your achievements stay relevant to your career goals.',
    badge: 'Career Ready'
  }
]

const getHotNowPopupSeenKey = (user) => {
  const email = String(user?.email || '').trim().toLowerCase()
  return email ? `hot_now_popup_seen:${email}` : 'hot_now_popup_seen:guest'
}

const getHotNowPopupVisitCountKey = (user) => {
  const email = String(user?.email || '').trim().toLowerCase()
  return email ? `hot_now_popup_visits:${email}` : 'hot_now_popup_visits:guest'
}

const formatCountdown = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export default function Home() {
  const hasSeenStatsAnimation = typeof window !== 'undefined' && localStorage.getItem(HOME_STATS_ANIMATION_KEY) === 'true'
  const [featuredCourses, setFeaturedCourses] = useState([])
  const [showHotNowPopup, setShowHotNowPopup] = useState(false)
  const [hotNowCourseLinks, setHotNowCourseLinks] = useState({})
  const [hotNowActiveIndex, setHotNowActiveIndex] = useState(0)
  const [hotNowDiscountSeconds, setHotNowDiscountSeconds] = useState(HOT_NOW_DISCOUNT_SECONDS)
  const [recentlyCompletedCourse, setRecentlyCompletedCourse] = useState(COMPLETED_COURSE_LIST[0])
  const [testimonialStartIndex, setTestimonialStartIndex] = useState(0)
  const [testimonialVisibleCount, setTestimonialVisibleCount] = useState(3)
  const [stats, setStats] = useState(hasSeenStatsAnimation ? FINAL_STATS : INITIAL_STATS)
  const [testimonials, setTestimonials] = useState([])
  const [eligibleCourses, setEligibleCourses] = useState([])
  const [testimonialForm, setTestimonialForm] = useState({
    name: '',
    role: '',
    location: '',
    feedback: '',
    impact: '',
    courseId: ''
  })
  const [isSubmittingTestimonial, setIsSubmittingTestimonial] = useState(false)
  const statsSectionRef = useRef(null)
  const hasAnimatedStatsRef = useRef(hasSeenStatsAnimation)
  const defaultTestimonials = [
    {
      name: 'Ayesha Khan',
      role: 'Frontend Developer',
      location: 'Lahore',
      feedback: 'I landed my first remote job after completing the React and portfolio courses. The lessons were clear and practical.',
      impact: 'Salary increased by 2x in 8 months'
    },
    {
      name: 'Usman Ali',
      role: 'Digital Marketer',
      location: 'Faisalabad',
      feedback: 'The marketing roadmap helped me start freelancing confidently. I now manage multiple clients every month.',
      impact: 'Built a steady freelance income'
    },
    {
      name: 'Hina Batool',
      role: 'UI/UX Designer',
      location: 'Multan',
      feedback: 'From zero design skills to real client work, every module pushed me forward. Mentorship sessions were especially helpful.',
      impact: 'Completed 12 paid projects'
    },
    {
      name: 'Bilal Ahmed',
      role: 'Full Stack Developer',
      location: 'Rawalpindi',
      feedback: 'The JavaScript and React paths were exactly what I needed. The projects made my portfolio stand out in interviews.',
      impact: 'Got hired as a junior developer'
    },
    {
      name: 'Sana Riaz',
      role: 'Data Analyst',
      location: 'Islamabad',
      feedback: 'The Python and data science tracks are practical and easy to follow. I now build dashboards confidently for my team.',
      impact: 'Promoted to data analyst role'
    },
    {
      name: 'Hamza Javed',
      role: 'AI Enthusiast',
      location: 'Gujranwala',
      feedback: 'Machine learning modules turned complex topics into clear, actionable lessons. The assignments really improved my skills.',
      impact: 'Built and deployed first ML project'
    },
    {
      name: 'Nimra Aslam',
      role: 'Software Engineer',
      location: 'Sialkot',
      feedback: 'The course structure kept me consistent daily. I improved my coding confidence and started solving real-world tasks at work.',
      impact: 'Completed 3 production-ready projects'
    }
  ]
  const addToCart = useCartStore((state) => state.addToCart)
  const { isAuthenticated, user } = useAuthStore((state) => ({
    isAuthenticated: state.isAuthenticated,
    user: state.user
  }))

  useEffect(() => {
    fetchFeaturedCourses()
    fetchTestimonials()
    fetchEligibleCourses()
    fetchHotNowCourseLinks()

    const storageKey = 'home_completed_course_index'
    const savedIndex = parseInt(localStorage.getItem(storageKey) || '-1', 10)
    const nextIndex = Number.isNaN(savedIndex)
      ? 0
      : (savedIndex + 1) % COMPLETED_COURSE_LIST.length

    localStorage.setItem(storageKey, String(nextIndex))
    setRecentlyCompletedCourse(COMPLETED_COURSE_LIST[nextIndex])

  }, [])

  useEffect(() => {
    if (isAuthenticated && user) {
      setTestimonialForm((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
      }))
    }
  }, [isAuthenticated, user])

  useEffect(() => {
    const popupSeenKey = getHotNowPopupSeenKey(isAuthenticated ? user : null)
    const popupVisitCountKey = getHotNowPopupVisitCountKey(isAuthenticated ? user : null)
    const hasSeenPopup = localStorage.getItem(popupSeenKey) === 'true'
    const currentVisitCount = parseInt(localStorage.getItem(popupVisitCountKey) || '0', 10)
    const nextVisitCount = Number.isNaN(currentVisitCount) ? 1 : currentVisitCount + 1

    localStorage.setItem(popupVisitCountKey, String(nextVisitCount))

    if (hasSeenPopup) {
      setShowHotNowPopup(false)
      return
    }

    if (nextVisitCount < HOME_POPUP_VISIT_TARGET) {
      setShowHotNowPopup(false)
      return
    }

    localStorage.setItem(popupSeenKey, 'true')
    setHotNowDiscountSeconds(HOT_NOW_DISCOUNT_SECONDS)
    setHotNowActiveIndex(0)
    setShowHotNowPopup(true)
  }, [isAuthenticated, user])

  useEffect(() => {
    fetchEligibleCourses()
  }, [isAuthenticated])

  useEffect(() => {
    if (!showHotNowPopup || HOT_NOW_COURSES.length <= 1) return

    const intervalId = window.setInterval(() => {
      setHotNowActiveIndex((prev) => (prev + 1) % HOT_NOW_COURSES.length)
    }, 4000)

    return () => window.clearInterval(intervalId)
  }, [showHotNowPopup])

  useEffect(() => {
    if (!showHotNowPopup) return

    const intervalId = window.setInterval(() => {
      setHotNowDiscountSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [showHotNowPopup])

  useEffect(() => {
    const updateVisibleTestimonials = () => {
      if (window.innerWidth < 768) {
        setTestimonialVisibleCount(1)
        return
      }

      if (window.innerWidth < 1024) {
        setTestimonialVisibleCount(2)
        return
      }

      setTestimonialVisibleCount(3)
    }

    updateVisibleTestimonials()
    window.addEventListener('resize', updateVisibleTestimonials)

    return () => window.removeEventListener('resize', updateVisibleTestimonials)
  }, [])

  useEffect(() => {
    if (hasAnimatedStatsRef.current) {
      setStats(FINAL_STATS)
      return
    }

    let animationFrameId = null
    let startTime = null

    const animateStats = (timestamp) => {
      if (!startTime) {
        startTime = timestamp
      }

      const duration = 1800
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const easedProgress = 1 - Math.pow(1 - progress, 3)

      const nextStats = STATS_ANIMATION_CONFIG.reduce((acc, item) => {
        const currentValue = item.target * easedProgress
        const roundedValue = item.decimals > 0
          ? currentValue.toFixed(item.decimals)
          : Math.floor(currentValue).toString()

        acc[item.key] = `${roundedValue}${item.suffix}`
        return acc
      }, {})

      setStats(nextStats)

      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(animateStats)
        return
      }

      setStats(FINAL_STATS)
      hasAnimatedStatsRef.current = true
      localStorage.setItem(HOME_STATS_ANIMATION_KEY, 'true')
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry?.isIntersecting || hasAnimatedStatsRef.current) {
          return
        }

        animationFrameId = window.requestAnimationFrame(animateStats)
        observer.disconnect()
      },
      { threshold: 0.35 }
    )

    if (statsSectionRef.current) {
      observer.observe(statsSectionRef.current)
    }

    return () => {
      observer.disconnect()
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId)
      }
    }
  }, [])

  const fetchFeaturedCourses = async () => {
    try {
      const res = await axios.get(`${API_URL}/courses?limit=6`)
      setFeaturedCourses(res.data.courses)
    } catch (error) {
      console.error(error)
    }
  }

  const fetchHotNowCourseLinks = async () => {
    try {
      const res = await axios.get(`${API_URL}/courses?limit=100`)
      const courses = res.data?.courses || []

      const links = {}
      HOT_NOW_COURSES.forEach((hotCourse) => {
        const match = courses.find((course) =>
          course.title?.toLowerCase() === hotCourse.title.toLowerCase()
        )

        if (match?._id) {
          links[hotCourse.title] = `/course/${match._id}`
        }
      })

      setHotNowCourseLinks(links)
    } catch (error) {
      setHotNowCourseLinks({})
    }
  }

  const fetchTestimonials = async () => {
    try {
      const res = await axios.get(`${API_URL}/testimonials?limit=7`)
      setTestimonials(res.data.testimonials || [])
    } catch (error) {
      console.error(error)
    }
  }

  const fetchEligibleCourses = async () => {
    if (!isAuthenticated) {
      setEligibleCourses([])
      return
    }

    try {
      const res = await axios.get(`${API_URL}/testimonials/eligible-courses`)
      const courses = res.data.eligibleCourses || []
      setEligibleCourses(courses)
      setTestimonialForm((prev) => ({ ...prev, courseId: courses[0]?._id || '' }))
    } catch (error) {
      setEligibleCourses([])
    }
  }

  const handleTestimonialSubmit = async (e) => {
    e.preventDefault()

    if (!isAuthenticated) {
      toast.error('Please login to add a testimonial')
      return
    }

    setIsSubmittingTestimonial(true)
    try {
      await axios.post(`${API_URL}/testimonials`, testimonialForm)
      toast.success('Request submitted. It will appear after admin approval.')
      setTestimonialForm((prev) => ({
        ...prev,
        role: '',
        location: '',
        feedback: '',
        impact: '',
        courseId: ''
      }))
      fetchEligibleCourses()
      fetchTestimonials()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add testimonial')
    } finally {
      setIsSubmittingTestimonial(false)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 }
    }
  }

  const approvedTestimonials = testimonials.slice(0, TESTIMONIAL_TARGET_COUNT)
  const fallbackNeeded = Math.max(0, TESTIMONIAL_TARGET_COUNT - approvedTestimonials.length)
  const testimonialItems = approvedTestimonials.length
    ? [...approvedTestimonials, ...defaultTestimonials.slice(0, fallbackNeeded)]
    : defaultTestimonials.slice(0, TESTIMONIAL_TARGET_COUNT)
  const testimonialCount = testimonialItems.length
  const visibleTestimonials = testimonialCount
    ? Array.from({ length: Math.min(testimonialVisibleCount, testimonialCount) }, (_, offset) => {
        const index = (testimonialStartIndex + offset) % testimonialCount
        return testimonialItems[index]
      })
    : []

  const handleNextTestimonials = () => {
    if (!testimonialCount) return
    setTestimonialStartIndex((prev) => (prev + 1) % testimonialCount)
  }

  const handlePrevTestimonials = () => {
    if (!testimonialCount) return
    setTestimonialStartIndex((prev) => (prev - 1 + testimonialCount) % testimonialCount)
  }

  const activeHotNowCourse = HOT_NOW_COURSES[hotNowActiveIndex] || HOT_NOW_COURSES[0]
  const discountExpired = hotNowDiscountSeconds === 0

  return (
    <div className="pt-20">
      {showHotNowPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-primary-100 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-500">Hot Now</p>
                <h2 className="mt-1 text-2xl font-bold text-primary-900">Trending Courses For You</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowHotNowPopup(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-primary-200 text-primary-700 hover:bg-primary-50"
                aria-label="Close hot now popup"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 px-6 py-6">
              <div className="rounded-2xl border border-primary-100 bg-primary-50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-600">
                    Limited offer
                  </p>
                  <div className={`rounded-full px-3 py-1 text-xs font-semibold ${discountExpired ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {discountExpired ? 'Offer expired' : `Ends in ${formatCountdown(hotNowDiscountSeconds)}`}
                  </div>
                </div>

                <h3 className="mt-3 text-lg font-semibold text-primary-900">{activeHotNowCourse.title}</h3>
                <p className="mt-2 text-sm text-primary-600">{activeHotNowCourse.description}</p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {HOT_NOW_COURSES.map((course, index) => (
                    <button
                      key={course.title}
                      type="button"
                      onClick={() => setHotNowActiveIndex(index)}
                      className={`h-2.5 rounded-full transition-all ${index === hotNowActiveIndex ? 'w-8 bg-primary-600' : 'w-2.5 bg-primary-300 hover:bg-primary-500'}`}
                      aria-label={`Show ${course.title}`}
                    />
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setHotNowActiveIndex((prev) => (prev - 1 + HOT_NOW_COURSES.length) % HOT_NOW_COURSES.length)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-primary-200 text-primary-700 hover:bg-primary-100"
                    aria-label="Previous hot course"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHotNowActiveIndex((prev) => (prev + 1) % HOT_NOW_COURSES.length)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-primary-200 text-primary-700 hover:bg-primary-100"
                    aria-label="Next hot course"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <Link
                    to={hotNowCourseLinks[activeHotNowCourse.title] || `/courses?search=${encodeURIComponent(activeHotNowCourse.search)}`}
                    onClick={() => setShowHotNowPopup(false)}
                    className="inline-flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700"
                  >
                    {discountExpired ? 'View Course' : `Join Now and Get Discount (${formatCountdown(hotNowDiscountSeconds)})`}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-primary-100" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse-slow" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow" style={{ animationDelay: '2s' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 rounded-full text-primary-700 font-medium mb-6"
              >
                <Sparkles className="w-4 h-4" />
                <span>#1 Learning Platform in Punjab</span>
              </motion.div>

              <h1 className="text-5xl lg:text-7xl font-bold text-primary-900 leading-tight mb-6">
                Learn Without <br />
                <span className="gradient-text">Limits</span>
              </h1>

              <p className="text-xl text-primary-700 mb-8 max-w-lg">
                Access 200+ courses from top instructors. Learn coding, design, business, and more in Urdu & English.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link
                  to="/courses"
                  className="px-8 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-full font-semibold text-lg hover:shadow-xl hover:shadow-primary-500/30 transition-all btn-shine flex items-center gap-2"
                >
                  Explore Courses
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <button className="px-8 py-4 bg-white text-primary-700 rounded-full font-semibold text-lg border-2 border-primary-200 hover:border-primary-400 transition-all flex items-center gap-2">
                  <Play className="w-5 h-5" />
                  Watch Demo
                </button>
              </div>

              <div className="mt-12 flex items-center gap-8">
                <div className="flex -space-x-3">
                  {[
                    'https://i.pravatar.cc/80?img=12',
                    'https://i.pravatar.cc/80?img=32',
                    'https://i.pravatar.cc/80?img=47',
                    'https://i.pravatar.cc/80?img=68'
                  ].map((avatar, i) => (
                    <img
                      key={avatar}
                      src={avatar}
                      alt={`Student avatar ${i + 1}`}
                      className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-md"
                    />
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1 text-yellow-500">
                    {[1,2,3,4,5].map((i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-primary-600">Trusted by 1,000+ students</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="relative"
            >
              <div className="relative z-10 bg-white rounded-3xl shadow-2xl shadow-primary-500/20 p-6 animate-float">
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop"
                  alt="Students learning"
                  className="rounded-2xl w-full"
                />
                <div className="absolute -bottom-6 -left-6 w-[min(92vw,34rem)] rounded-2xl bg-white shadow-xl p-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-bold text-primary-900">Course Completed!</p>
                      <p className="text-sm text-primary-600">{recentlyCompletedCourse}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section ref={statsSectionRef} className="py-20 bg-primary-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {[
              { icon: Users, label: 'Active Students', value: stats.students },
              { icon: BookOpen, label: 'Total Courses', value: stats.courses },
              { icon: Award, label: 'Expert Instructors', value: stats.instructors },
              { icon: Star, label: 'Average Rating', value: stats.rating },
            ].map((stat, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="text-center"
              >
                <stat.icon className="w-10 h-10 mx-auto mb-4 text-primary-300" />
                <div className="text-4xl font-bold mb-2">{stat.value}</div>
                <div className="text-primary-300">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-primary-900 mb-4">Featured Courses</h2>
            <p className="text-xl text-primary-600 max-w-2xl mx-auto">
              Start your learning journey with our most popular courses
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {(featuredCourses || []).map((course, index) => (
              <CourseCard
                key={course._id}
                course={course}
                index={index}
                onAddToCart={() => {
                  addToCart(course)
                  toast.success('Course added to cart')
                }}
              />
            ))}
          </motion.div>

          <div className="text-center mt-12">
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-700 rounded-full font-semibold border-2 border-primary-200 hover:border-primary-500 hover:bg-primary-50 transition-all"
            >
              View All Courses
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-b from-white to-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-4xl font-bold text-primary-900 mb-4">Testimonials</h2>
            <p className="text-xl text-primary-600 max-w-3xl mx-auto">
              Join others transforming their lives through learning
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {(visibleTestimonials || []).map((person, offset) => (
              <motion.article
                key={`${person._id || person.name}-${(testimonialStartIndex + offset) % testimonialCount}`}
                variants={itemVariants}
                className="bg-white rounded-2xl border border-primary-100 shadow-md p-6 hover-lift"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-lg">
                    {person.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}
                  </div>
                  <Quote className="w-8 h-8 text-primary-300" />
                </div>

                <p className="text-primary-700 leading-relaxed mb-5">"{person.feedback}"</p>

                <div className="border-t border-primary-100 pt-4">
                  <h3 className="text-lg font-semibold text-primary-900">{person.name}</h3>
                  <p className="text-sm text-primary-600">{person.role} • {person.location}</p>
                  <p className="text-sm font-medium text-primary-700 mt-2">{person.impact}</p>
                </div>
              </motion.article>
            ))}
          </motion.div>

          {testimonialCount > testimonialVisibleCount && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handlePrevTestimonials}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-primary-200 bg-white text-primary-700 hover:bg-primary-50"
                aria-label="Previous testimonials"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleNextTestimonials}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-primary-200 bg-white text-primary-700 hover:bg-primary-50"
                aria-label="Next testimonials"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}

          <div className="mt-14 max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl border border-primary-100 shadow-md p-6 sm:p-8">
              <h3 className="text-2xl font-bold text-primary-900 mb-2">Share Your Story</h3>
              <p className="text-primary-600 mb-6">
                You can request a testimonial only for purchased courses. It will be published after admin approval.
              </p>

              {isAuthenticated ? (
                eligibleCourses.length > 0 ? (
                <form onSubmit={handleTestimonialSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-primary-700 mb-2">Course</label>
                    <select
                      value={testimonialForm.courseId}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, courseId: e.target.value })}
                      className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                      required
                    >
                      {(eligibleCourses || []).map((course) => (
                        <option key={course._id} value={course._id}>{course.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={testimonialForm.name}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })}
                      className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Your Role"
                      value={testimonialForm.role}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, role: e.target.value })}
                      className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                      required
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Location"
                      value={testimonialForm.location}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, location: e.target.value })}
                      className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <input
                      type="text"
                      placeholder="Impact (e.g. Got first job in 4 months)"
                      value={testimonialForm.impact}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, impact: e.target.value })}
                      className="w-full px-4 py-3 border border-primary-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  <textarea
                    placeholder="Write your testimonial"
                    value={testimonialForm.feedback}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, feedback: e.target.value })}
                    className="w-full px-4 py-3 border border-primary-200 rounded-xl min-h-32 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    required
                  />

                  <button
                    type="submit"
                    disabled={isSubmittingTestimonial}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors disabled:opacity-60"
                  >
                    {isSubmittingTestimonial ? 'Submitting...' : 'Add Testimonial'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
                ) : (
                  <div className="text-center sm:text-left">
                    <p className="text-primary-700 mb-4">No eligible purchased course found or request already submitted.</p>
                    <Link
                      to="/courses"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors"
                    >
                      Explore Courses
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                )
              ) : (
                <div className="text-center sm:text-left">
                  <p className="text-primary-700 mb-4">Login required to add your testimonial.</p>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors"
                  >
                    Login to Continue
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1.4fr] lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-primary-100 px-4 py-2 text-sm font-semibold text-primary-700">
                <Award className="h-4 w-4" />
                Certification Section
              </div>
              <h2 className="mt-5 text-4xl font-bold text-primary-900">Earn Certificates That Strengthen Your Profile</h2>
              <p className="mt-5 max-w-xl text-lg text-primary-600">
                Complete your learning path and get certificates you can showcase for internships, client work, freelance marketplaces, and job applications.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  'Certificate-ready course completion milestones',
                  'Useful for CVs, LinkedIn, and student portfolios',
                  'Designed to make practical skill progress visible'
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3 rounded-2xl bg-primary-50 px-4 py-4 text-primary-700">
                    <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary-600" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <Link
                to="/courses"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary-600 px-6 py-3 font-semibold text-white hover:bg-primary-700"
              >
                Explore Courses
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid gap-5 md:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3"
            >
              {CERTIFICATION_HIGHLIGHTS.map((item) => (
                <motion.article
                  key={item.title}
                  variants={itemVariants}
                  className="rounded-3xl border border-primary-100 bg-gradient-to-b from-primary-50 to-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-white">
                      <Award className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary-700">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-primary-900">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-primary-600">{item.description}</p>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      <Chatbot />
    </div>
  )
}

function CourseCard({ course, index, onAddToCart }) {
  const instructorDisplayName = course.instructorName || course.instructor?.name || 'Instructor'

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { delay: index * 0.1 }
        }
      }}
      className="bg-white rounded-2xl overflow-hidden shadow-lg hover-lift group"
    >
      <div className="relative h-48 bg-gradient-to-br from-primary-400 to-primary-600 overflow-hidden">
        <img
          src={course.thumbnail || `https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&auto=format&fit=crop`}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur rounded-full text-sm font-medium text-primary-700">
          {course.category}
        </div>
      </div>
      
      <div className="p-6">
        <h3 className="text-xl font-bold text-primary-900 mb-2 line-clamp-2">{course.title}</h3>
        <p className="text-primary-600 text-sm mb-4">{instructorDisplayName}</p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-500 fill-current" />
            <span className="font-semibold text-primary-900">{course.averageRating || '4.5'}</span>
            <span className="text-primary-500 text-sm">({course.totalStudents || 0})</span>
          </div>
          <div className="text-right">
            {course.discountPrice && course.discountPrice < course.price ? (
              <>
                <div className="text-sm text-primary-400 line-through">PKR {course.price}</div>
                <div className="text-2xl font-bold text-primary-600">PKR {course.discountPrice}</div>
              </>
            ) : (
              <div className="text-2xl font-bold text-primary-600">PKR {course.price}</div>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={`/course/${course._id}`}
            className="inline-flex items-center justify-center rounded-full border border-primary-200 px-4 py-3 text-sm font-semibold text-primary-700 hover:bg-primary-50"
          >
            View Details
          </Link>
          <button
            type="button"
            onClick={onAddToCart}
            className="inline-flex items-center justify-center rounded-full bg-primary-600 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-700"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </motion.div>
  )
}
