import { useState } from 'react'
import toast from 'react-hot-toast'

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 600))
      toast.success('Message sent successfully! We will contact you soon.')
      setFormData({ name: '', email: '', subject: '', message: '' })
    } catch (error) {
      toast.error('Unable to send your message. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen pt-24 pb-12 bg-primary-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white p-10 shadow-xl">
          <h1 className="text-4xl font-bold text-primary-900">Contact Us</h1>
          <p className="mt-4 text-primary-600">Have a question or need help? Send us a message and our support team will get back to you.</p>

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-primary-900">Get in touch</h2>
                <p className="mt-3 text-primary-600">Email us at <span className="font-medium text-primary-700">support@seekhopunjab.com</span> or use the form.</p>
              </div>
              <div className="rounded-3xl bg-primary-50 p-6">
                <p className="text-sm font-semibold uppercase tracking-wider text-primary-500">Office</p>
                <p className="mt-3 text-primary-700">Lahore, Punjab</p>
                <p className="mt-2 text-primary-600">Mon – Fri, 9:00 AM – 6:00 PM</p>
              </div>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Name</span>
                <input
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Email</span>
                <input
                  required
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Subject</span>
                <input
                  required
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-primary-700">Message</span>
                <textarea
                  required
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="5"
                  className="mt-2 w-full rounded-2xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 outline-none focus:border-primary-500"
                />
              </label>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
