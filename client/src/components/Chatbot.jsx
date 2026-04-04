import { useEffect, useState } from 'react'
import { MessageSquare, Send, X } from 'lucide-react'

const cannedResponses = [
  {
    keywords: ['cart', 'add to cart', 'checkout'],
    response:
      'To add a course, click the Add to Cart button on any course card. Then open the Cart page to review and checkout.'
  },
  {
    keywords: ['course', 'courses', 'browse', 'search'],
    response:
      'You can browse all available courses from the Courses page, or use the View Details button to learn more about a specific course.'
  },
  {
    keywords: ['login', 'register', 'account', 'sign in', 'sign up'],
    response:
      'If you want to access your cart or checkout, please login or register first. Then the Cart page will remember your selected courses.'
  },
  {
    keywords: ['price', 'pricing', 'cost'],
    response:
      'Course prices are shown on each course card. If a discount price is available, it will display there too.'
  },
  {
    keywords: ['language', 'level', 'instructor'],
    response:
      'Each course card includes instructor info, language, and difficulty level. You can inspect details before adding it to your cart.'
  },
  {
    keywords: ['payment', 'stripe', 'card', 'pay'],
    response:
      'We currently support secure payment during checkout. Just complete the checkout form and submit your payment details on the payment page.'
  },
  {
    keywords: ['refund', 'cancel', 'return'],
    response:
      'If you need a refund or course cancellation, please contact support at support@seekhopunjab.com and our team will assist you.'
  },
  {
    keywords: ['support', 'help', 'question', 'query'],
    response:
      'I can help with common questions about browsing courses, adding to cart, checkout, or account setup. Ask me anything.'
  },
  {
    keywords: ['contact', 'email', 'support@seekhopunjab.com'],
    response:
      'You can reach our support team at support@seekhopunjab.com or use the Contact page on the site.'
  }
]

const quickSuggestions = [
  'How do I add a course to the cart?',
  'How do I checkout?',
  'How do I register?',
  'How do I contact support?'
]

const STORAGE_KEY = 'seekho-punjab-chat-history'

function findResponse(message) {
  const normalized = message.toLowerCase()
  for (const item of cannedResponses) {
    if (item.keywords.some((keyword) => normalized.includes(keyword))) {
      return item.response
    }
  }
  return 'I am here to help! Try asking about courses, cart, checkout, or how to register on the site.'
}

export default function Chatbot() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Hello! I am the Seekho Punjab assistant. Ask me about courses, cart, checkout, registration, or support.'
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
        text: 'Hello! I am the Seekho Punjab assistant. Ask me about courses, cart, checkout, registration, or support.'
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
              <p className="font-semibold">Ask Seekho</p>
              <p className="text-xs text-primary-100">New user help chatbot</p>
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
            <p className="text-sm">Tap to open the chatbot and ask any question.</p>
          </div>
        )}
      </div>
    </div>
  )
}
