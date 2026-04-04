import { Facebook, Instagram, Twitter, Mail, MapPin, Phone } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-slate-950 text-white pt-16 pb-10">
      <div className="pointer-events-none absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.9),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(15,23,42,0.8),_transparent_25%)]" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-4">
          <div>
            <h3 className="text-2xl font-semibold text-white">Seekho Punjab</h3>
            <p className="mt-4 text-sm text-primary-300 leading-relaxed">
              Learn from local experts, grow your skills, and join a vibrant learning community across Punjab.
            </p>
            <div className="mt-6 flex items-center gap-4">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="text-primary-300 hover:text-white">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="text-primary-300 hover:text-white">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="text-primary-300 hover:text-white">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-white">Explore</h4>
            <ul className="mt-5 space-y-3 text-sm text-primary-300">
              <li><a href="/" className="hover:text-white">Home</a></li>
              <li><a href="/courses" className="hover:text-white">Courses</a></li>
              <li><a href="/about" className="hover:text-white">About</a></li>
              <li><a href="/contact" className="hover:text-white">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-white">Resources</h4>
            <ul className="mt-5 space-y-3 text-sm text-primary-300">
              <li><a href="/login" className="hover:text-white">Login</a></li>
              <li><a href="/register" className="hover:text-white">Register</a></li>
              <li><a href="/dashboard" className="hover:text-white">Dashboard</a></li>
              <li><a href="/admin" className="hover:text-white">Admin Panel</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-white">Contact</h4>
            <div className="mt-5 space-y-4 text-sm text-primary-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary-400 mt-1" />
                <p>Lahore, Punjab, Pakistan</p>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-primary-400 mt-1" />
                <p><a href="mailto:support@seekhopunjab.com" className="hover:text-white">support@seekhopunjab.com</a></p>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-primary-400 mt-1" />
                <p>+92 300 1234567</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-center text-sm text-primary-500">
          <p>© {new Date().getFullYear()} Seekho Punjab. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
