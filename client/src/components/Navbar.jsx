import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, BookOpen, LogOut, LayoutDashboard, ShoppingCart, Settings, Search } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useCartStore } from '../store/cartStore'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const profileMenuRef = useRef(null)
  const { user, isAuthenticated, logout, isAdmin } = useAuthStore((state) => ({
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    logout: state.logout,
    isAdmin: state.isAdmin
  }))
  const cartCount = useCartStore((state) => state.items.length)
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    if (location.pathname === '/courses') {
      setSearchTerm(searchParams.get('search') || '')
      return
    }

    setSearchTerm('')
  }, [location.pathname, searchParams])

  const handleLogout = () => {
    setIsProfileMenuOpen(false)
    logout()
    navigate('/')
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()

    const nextSearch = searchTerm.trim()
    if (!nextSearch) {
      navigate('/courses')
      setIsOpen(false)
      return
    }

    navigate(`/courses?search=${encodeURIComponent(nextSearch)}`)
    setIsOpen(false)
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Courses', path: '/courses' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ]

  const isAdminUser = isAdmin && typeof isAdmin === 'function' ? isAdmin() : false
  const visibleNavLinks = isAdminUser
    ? navLinks.filter((link) => link.name === 'Courses')
    : navLinks

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed w-full z-50 glass shadow-lg"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center"
            >
              <BookOpen className="w-6 h-6 text-white" />
            </motion.div>
            <span className="text-2xl font-bold gradient-text">Seekho Punjab</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {(visibleNavLinks || []).map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="text-primary-800 hover:text-primary-600 font-medium transition-colors relative group"
              >
                {link.name}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary-500 transition-all group-hover:w-full" />
              </Link>
            ))}

            <form onSubmit={handleSearchSubmit} className="flex items-center">
              <div className="flex items-center gap-2 rounded-full border border-primary-200 bg-white/90 px-4 py-2 shadow-sm focus-within:border-primary-400">
                <Search className="w-4 h-4 text-primary-500" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search courses"
                  className="w-44 bg-transparent text-sm text-primary-800 placeholder:text-primary-400 focus:outline-none"
                />
              </div>
            </form>

            <div className="flex items-center gap-4">
              {!isAdmin() && (
                <Link
                  to="/cart"
                  className="flex items-center gap-2 text-primary-700 hover:text-primary-600"
                >
                  <ShoppingCart className="w-5 h-5" />
                  Cart ({cartCount})
                </Link>
              )}

              {isAuthenticated ? (
                <>
                  {isAdmin() && (
                    <Link
                      to="/add-course"
                      className="text-primary-700 hover:text-primary-600 font-medium"
                    >
                      Add Course
                    </Link>
                  )}
                  {isAdmin() && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2 text-primary-700 hover:text-primary-600"
                    >
                      <LayoutDashboard className="w-5 h-5" />
                      Admin
                    </Link>
                  )}
                  <div className="relative" ref={profileMenuRef}>
                    <button
                      type="button"
                      onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                      className="flex items-center gap-2"
                      aria-label="Open profile menu"
                    >
                      {user?.avatar ? (
                        <img
                          src={user.avatar}
                          alt="User avatar"
                          className="w-10 h-10 rounded-full object-cover border border-primary-200"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold">
                          {user?.name?.[0]}
                        </div>
                      )}
                    </button>

                    <AnimatePresence>
                      {isProfileMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          className="absolute right-0 mt-2 w-52 rounded-2xl border border-primary-100 bg-white shadow-xl py-2"
                        >
                          <div className="px-4 pb-2 mb-2 border-b border-primary-100">
                            <p className="text-sm font-semibold text-primary-900 truncate">{user?.name}</p>
                            <p className="text-xs text-primary-500 truncate">{user?.email}</p>
                          </div>
                          <Link
                            to="/dashboard"
                            onClick={() => setIsProfileMenuOpen(false)}
                            className="px-4 py-2 text-sm text-primary-700 hover:bg-primary-50 flex items-center gap-2"
                          >
                            <LayoutDashboard className="w-4 h-4" />
                            Dashboard
                          </Link>
                          <Link
                            to="/settings"
                            onClick={() => setIsProfileMenuOpen(false)}
                            className="px-4 py-2 text-sm text-primary-700 hover:bg-primary-50 flex items-center gap-2"
                          >
                            <Settings className="w-4 h-4" />
                            Settings / Edit Profile
                          </Link>
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full px-4 py-2 text-sm text-left text-primary-700 hover:bg-primary-50 flex items-center gap-2"
                          >
                            <LogOut className="w-4 h-4" />
                            Logout
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-primary-700 font-medium hover:text-primary-600"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    className="px-6 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-full font-medium hover:shadow-lg hover:shadow-primary-500/30 transition-all btn-shine"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-primary-800"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-primary-100"
          >
            <div className="px-4 py-6 space-y-4">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 rounded-full border border-primary-200 px-4 py-3">
                <Search className="w-5 h-5 text-primary-500" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search courses"
                  className="w-full bg-transparent text-primary-800 placeholder:text-primary-400 focus:outline-none"
                />
              </form>

              {(visibleNavLinks || []).map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="block text-lg font-medium text-primary-800 hover:text-primary-600"
                >
                  {link.name}
                </Link>
              ))}
              {!isAdminUser && (
                <Link
                  to="/cart"
                  onClick={() => setIsOpen(false)}
                  className="block text-lg font-medium text-primary-700"
                >
                  Cart ({cartCount})
                </Link>
              )}
              {!isAuthenticated && (
                <>
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="block text-lg font-medium text-primary-700"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsOpen(false)}
                    className="block w-full text-center px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-full font-medium"
                  >
                    Get Started
                  </Link>
                </>
              )}
              {isAuthenticated && (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="block text-lg font-medium text-primary-700"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setIsOpen(false)}
                    className="block text-lg font-medium text-primary-700"
                  >
                    Settings / Edit Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block text-left text-lg font-medium text-primary-700"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
