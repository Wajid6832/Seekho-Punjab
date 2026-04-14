import { useEffect, useState } from 'react'
import { MessageSquare, Send, X } from 'lucide-react'

const cannedResponses = [
  // ── Platform / About ──────────────────────────────────────────────────────
  {
    keywords: ['seekho punjab', 'what is seekho', 'about seekho', 'about this', 'platform', 'this website', 'this site', 'about us'],
    response:
      'Seekho Punjab is an online learning platform that connects students with talented local instructors. We offer practical courses on coding, design, business, and more — taught in Urdu & English.'
  },
  // ── Courses / Browsing ────────────────────────────────────────────────────
  {
    keywords: ['browse course', 'find course', 'all course', 'list of course', 'see course', 'view course', 'available course'],
    response:
      'Visit the Courses page from the navigation menu to browse all available courses. You can filter by category, level (beginner / intermediate / advanced), or search by keyword.'
  },
  {
    keywords: ['search course', 'filter course', 'category', 'coding', 'design', 'business', 'level', 'beginner', 'intermediate', 'advanced'],
    response:
      'On the Courses page you can filter courses by category (e.g. coding, design, business) and by difficulty level: Beginner, Intermediate, or Advanced. Use the search bar to find a course by title or description.'
  },
  {
    keywords: ['course detail', 'course info', 'course description', 'what is in', 'syllabus', 'curriculum', 'lectures', 'sections', 'what will i learn', 'requirements'],
    response:
      'Click "View Details" on any course card to see the full course page — it shows the syllabus, sections, lectures, requirements, what you will learn, instructor info, ratings, and reviews.'
  },
  {
    keywords: ['featured course', 'trending', 'hot', 'popular', 'recommended'],
    response:
      'The home page showcases Featured Courses and Trending Courses. You can also browse all courses on the Courses page and sort or filter them to find the most popular ones.'
  },
  {
    keywords: ['language', 'urdu', 'english', 'medium'],
    response:
      'Courses on Seekho Punjab are taught in Urdu, English, or both. The language of each course is shown on its detail page.'
  },
  // ── Registration / Login ──────────────────────────────────────────────────
  {
    keywords: ['register', 'sign up', 'create account', 'new account', 'join'],
    response:
      'Click "Register" in the top navigation. Fill in your name, email, and password to create a free account. After registering you can browse courses, add them to your cart, and enrol.'
  },
  {
    keywords: ['login', 'sign in', 'log in', 'my account', 'account'],
    response:
      'Click "Login" in the navigation bar and enter your email and password. You can also sign in with Google using the Google button on the login page.'
  },
  {
    keywords: ['google', 'oauth', 'social login', 'login with google', 'sign in with google'],
    response:
      'We support Google sign-in. On the Login or Register page, click the "Continue with Google" button to log in or create an account using your Google credentials — no password needed.'
  },
  {
    keywords: ['forgot password', 'reset password', 'recover password', 'lost password', 'forget password'],
    response:
      'On the Login page, click "Forgot Password". You can recover your password using your registered email or phone number. Follow the verification steps and you will be able to set a new password.'
  },
  {
    keywords: ['change password', 'update password', 'new password', 'current password'],
    response:
      'Go to your Dashboard after logging in. There you will find the "Change Password" section — enter your current password, choose a new one, confirm it, and save.'
  },
  // ── Selfie / Identity Verification ───────────────────────────────────────
  {
    keywords: ['selfie', 'face', 'camera', 'verification', 'identity', 'verify'],
    response:
      'Seekho Punjab may ask for a quick selfie during certain security steps (such as password reset verification). Allow camera access when prompted and follow the on-screen instructions.'
  },
  // ── Cart ──────────────────────────────────────────────────────────────────
  {
    keywords: ['cart', 'add to cart', 'shopping cart', 'basket'],
    response:
      'To add a course, click "Add to Cart" on any course card or its detail page. Then open the Cart page (cart icon in the navigation) to review your selected courses before checking out.'
  },
  {
    keywords: ['remove from cart', 'delete from cart', 'clear cart'],
    response:
      'Open the Cart page and click the remove (×) button next to any course you want to take out. You can also clear your entire cart from there.'
  },
  // ── Checkout / Payment ────────────────────────────────────────────────────
  {
    keywords: ['checkout', 'check out', 'how to buy', 'purchase', 'buy course'],
    response:
      'Go to the Cart page and click "Checkout". Fill in the required details and complete your payment. Once the payment is confirmed, the course is added to your enrolled courses automatically.'
  },
  {
    keywords: ['payment', 'pay', 'card', 'how to pay', 'payment method'],
    response:
      'We accept secure online payment during checkout. Follow the checkout form instructions to enter your payment details and confirm your order.'
  },
  {
    keywords: ['price', 'pricing', 'cost', 'fee', 'how much', 'pkr', 'rupee', '1899', 'sale', 'discount'],
    response:
      'Course prices are shown on each course card. We often run special sales — the current live sale price is PKR 1,899 per course. Any active discount price is displayed automatically on the card.'
  },
  {
    keywords: ['free', 'free course', 'no cost', 'trial'],
    response:
      'Some course lectures are marked as "Preview" and can be watched for free before purchasing. Open a course detail page and look for preview lectures in the curriculum section.'
  },
  // ── Enrolment / Access ────────────────────────────────────────────────────
  {
    keywords: ['enrol', 'enroll', 'access course', 'watch course', 'start course', 'my course', 'purchased course'],
    response:
      'After a successful payment your course appears in your enrolled courses. Go to the Dashboard or navigate to your Course Detail page to start watching lectures.'
  },
  {
    keywords: ['dashboard', 'my dashboard', 'learner dashboard'],
    response:
      'Your Dashboard is available after login. It shows your profile, enrolled courses, and (for admins) a link to the Admin Panel. Find it in the top navigation after signing in.'
  },
  // ── Certificates ──────────────────────────────────────────────────────────
  {
    keywords: ['certificate', 'certification', 'completion', 'achievement', 'credential', 'internship', 'job', 'profile', 'showcase'],
    response:
      'Seekho Punjab issues industry-ready certificates upon course completion. These certificates are shareable and can be used in internship applications, freelance profiles, client work, and job applications.'
  },
  // ── Ratings / Reviews / Testimonials ─────────────────────────────────────
  {
    keywords: ['review', 'rating', 'rate', 'stars', 'feedback'],
    response:
      'You can leave a rating and review on a course you have purchased. Open the course detail page after enrolment and scroll to the Ratings section.'
  },
  {
    keywords: ['testimonial', 'write testimonial', 'submit testimonial'],
    response:
      'To write a testimonial, go to the course detail page of a purchased course and submit your testimonial. It will appear on the site after admin approval.'
  },
  // ── Instructors ───────────────────────────────────────────────────────────
  {
    keywords: ['instructor', 'teacher', 'trainer', 'who teaches', 'tutor'],
    response:
      'Each course page shows the instructor\'s name, photo, and bio. Seekho Punjab works with local expert instructors who specialise in their subjects.'
  },
  {
    keywords: ['become instructor', 'teach', 'add course', 'upload course', 'create course'],
    response:
      'If you are interested in becoming an instructor on Seekho Punjab, please contact us at support@seekhopunjab.com. Once approved as an instructor, you can create and publish courses from the Add Course page.'
  },
  // ── Admin ─────────────────────────────────────────────────────────────────
  {
    keywords: ['admin', 'admin panel', 'admin dashboard', 'manage course', 'manage user', 'approve'],
    response:
      'The Admin Panel is accessible to admin accounts only. It lets you manage users, approve or edit courses, reorder course positions, view orders, and moderate testimonials.'
  },
  {
    keywords: ['reorder course', 'course order', 'course position', 'sort course', 'change order'],
    response:
      'Admins can change the display order of courses from the Admin Panel → Courses tab. Use the ↑ / ↓ arrow buttons next to each course to reorder them, then click "Save Order" to apply the changes site-wide.'
  },
  // ── Refund / Cancellation ─────────────────────────────────────────────────
  {
    keywords: ['refund', 'cancel', 'cancellation', 'return', 'money back'],
    response:
      'For refund or cancellation requests, please email support@seekhopunjab.com with your order details. Our support team will review and respond within 1–2 business days.'
  },
  // ── Contact / Office ─────────────────────────────────────────────────────
  {
    keywords: ['contact', 'reach us', 'get in touch', 'contact us', 'office', 'address', 'location', 'lahore', 'hours', 'timing', 'working hours'],
    response:
      'You can reach us at support@seekhopunjab.com or use the Contact page on the site. Our office is in Lahore, Punjab — open Monday to Friday, 9:00 AM – 6:00 PM.'
  },
  {
    keywords: ['email', 'support email', 'support@seekhopunjab', 'mail'],
    response:
      'Our support email is support@seekhopunjab.com. Send us your question or issue and we will get back to you as soon as possible.'
  },
  // ── Navigation / Settings ─────────────────────────────────────────────────
  {
    keywords: ['setting', 'settings', 'profile', 'update profile', 'edit profile', 'change name', 'change email'],
    response:
      'Go to Settings from the navigation menu after logging in. You can update your profile information (name, email, avatar) and change your password from there.'
  },
  {
    keywords: ['logout', 'log out', 'sign out'],
    response:
      'To log out, open the navigation menu and click "Logout". This will end your session securely.'
  },
  // ── General help ─────────────────────────────────────────────────────────
  {
    keywords: ['help', 'support', 'problem', 'issue', 'not working', 'error', 'trouble', 'question', 'query'],
    response:
      'I am here to help! You can ask me anything about Seekho Punjab — courses, enrolment, payment, certificates, account settings, and more. For issues I cannot solve, email support@seekhopunjab.com.'
  }
]

const quickSuggestions = [
  'What is Seekho Punjab?',
  'How do I enrol in a course?',
  'What is the course price?',
  'Do I get a certificate?',
  'How do I reset my password?',
  'How do I contact support?'
]

const STORAGE_KEY = 'seekho-punjab-chat-history'

function findResponse(message) {
  const normalized = message.toLowerCase()
  let bestMatch = null
  let bestScore = 0

  for (const item of cannedResponses) {
    let score = 0
    for (const keyword of item.keywords) {
      if (normalized.includes(keyword)) {
        // longer keyword matches are more specific — reward them
        score += keyword.split(' ').length
      }
    }
    if (score > bestScore) {
      bestScore = score
      bestMatch = item
    }
  }

  if (bestMatch) return bestMatch.response

  return 'I am not sure about that one. You can email us at support@seekhopunjab.com or ask me about courses, enrolment, payment, certificates, account settings, or anything else about Seekho Punjab!'
}

export default function Chatbot() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Hello! I am the Seekho Punjab assistant 👋 Ask me anything about courses, enrolment, payment, certificates, account settings, or how the platform works.'
    }
  ])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed)
        }
      } catch (error) {
        console.error('Failed to load chatbot history:', error)
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
  }, [messages])

  const sendMessage = (text) => {
    const message = text.trim()
    if (!message) return

    const userMessage = { from: 'user', text: message }
    setMessages((current) => [...current, userMessage])
    setInput('')

    const response = findResponse(message)
    setTimeout(() => {
      setMessages((current) => [...current, { from: 'bot', text: response }])
    }, 300)
  }

  const handleSend = () => {
    sendMessage(input)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      handleSend()
    }
  }

  const handleSuggestion = (question) => {
    sendMessage(question)
  }

  const clearHistory = () => {
    const starter = [
      {
        from: 'bot',
        text: 'Hello! I am the Seekho Punjab assistant 👋 Ask me anything about courses, enrolment, payment, certificates, account settings, or how the platform works.'
      }
    ]
    setMessages(starter)
    setInput('')
    localStorage.removeItem(STORAGE_KEY)
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 text-sm">
      <div className="shadow-2xl rounded-3xl overflow-hidden bg-white border border-primary-200 w-80">
        <div className="flex items-center justify-between bg-primary-600 px-4 py-3 text-white">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            <div>
              <p className="text-xs font-semibold">Ask Seekho</p>
              <p className="text-xs text-primary-100">Your Seekho Punjab assistant</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            className="rounded-full bg-white/20 p-1 hover:bg-white/30"
          >
            {open ? <X className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
          </button>
        </div>

        {open ? (
          <div className="bg-white p-4">
            <div className="mb-3 space-y-2">
              <div className="text-xs uppercase tracking-[0.2em] text-primary-500">Quick help</div>
              <div className="flex flex-wrap gap-2">
                {quickSuggestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => handleSuggestion(question)}
                    className="rounded-full border border-primary-200 px-3 py-1 text-xs text-primary-700 hover:bg-primary-50"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-3 mb-3">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.from === 'bot' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`rounded-2xl px-3 py-2 max-w-[85%] ${
                      message.from === 'bot'
                        ? 'bg-primary-50 text-primary-900'
                        : 'bg-primary-600 text-white'
                    }`}
                  >
                    {message.text}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 mb-2">
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a question..."
                className="w-full rounded-2xl border border-primary-200 px-3 py-2 text-sm outline-none focus:border-primary-400"
              />
              <button
                type="button"
                onClick={handleSend}
                className="rounded-2xl bg-primary-600 px-3 py-2 text-white hover:bg-primary-700"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={clearHistory}
              className="w-full rounded-2xl border border-primary-200 px-3 py-2 text-xs text-primary-700 hover:bg-primary-50"
            >
              Clear chat history
            </button>
          </div>
        ) : (
          <div className="bg-primary-50 px-4 py-3 text-primary-700">
            <p className="text-sm">Tap to open the assistant and ask anything about Seekho Punjab.</p>
          </div>
        )}
      </div>
    </div>
  )
}
