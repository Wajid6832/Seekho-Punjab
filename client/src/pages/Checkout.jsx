import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CreditCard, Smartphone, Wallet, CheckCircle, Lock, ArrowLeft } from 'lucide-react'
import axios from 'axios'
import { useAuthStore } from '../store/authStore'
import { useCartStore } from '../store/cartStore'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || '/api'

export default function Checkout() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const token = useAuthStore(state => state.token)
  const removeFromCart = useCartStore(state => state.removeFromCart)
  const syncCartItems = useCartStore(state => state.syncCartItems)
  const [course, setCourse] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState(null)
  const [step, setStep] = useState(1)
  const [isProcessing, setIsProcessing] = useState(false)
  const [orderDetails, setOrderDetails] = useState(null)

  const [paymentData, setPaymentData] = useState({
    jazzNumber: '',
    jazzCnic: '',
    easyNumber: '',
    easyOtp: ''
  })

  const instructorDisplayName = course?.instructorName || course?.instructor?.name || 'Instructor'

  useEffect(() => {
    fetchCourse()
  }, [courseId])

  const fetchCourse = async () => {
    try {
      const res = await axios.get(`${API_URL}/courses/${courseId}`)
      setCourse(res.data)
    } catch (error) {
      removeFromCart(courseId)
      await syncCartItems()
      toast.error('This course is no longer available. It was removed from your cart.')
      navigate('/cart')
    }
  }

  const handleCreateOrder = async () => {
    if (!paymentMethod) {
      toast.error('Please select a payment method')
      return
    }

    try {
      const res = await axios.post(`${API_URL}/payments/create-order`, {
        courseId,
        paymentMethod
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      setOrderDetails(res.data)
      setStep(2)
    } catch (error) {
      toast.error('Failed to create order')
    }
  }

  const handleVerifyPayment = async () => {
    setIsProcessing(true)
    
    if (paymentMethod === 'jazzcash' && (!paymentData.jazzNumber || !paymentData.jazzCnic)) {
      toast.error('Please fill all fields')
      setIsProcessing(false)
      return
    }
    
    if (paymentMethod === 'easypaisa' && (!paymentData.easyNumber || !paymentData.easyOtp)) {
      toast.error('Please fill all fields')
      setIsProcessing(false)
      return
    }

    try {
      await axios.post(`${API_URL}/payments/verify`, {
        orderId: orderDetails.orderId,
        transactionId: `TXN${Date.now()}`
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      setStep(3)
      toast.success('Payment successful!')
    } catch (error) {
      toast.error('Payment verification failed')
    }
    
    setIsProcessing(false)
  }

  if (!course) return <div className="pt-32 text-center">Loading...</div>

  return (
    <div className="min-h-screen pt-24 pb-12 bg-gradient-to-br from-primary-50 to-primary-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-primary-600 hover:text-primary-800 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </motion.button>

        <div className="grid md:grid-cols-5 gap-8">
          <div className="md:col-span-3">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-white rounded-3xl shadow-xl p-8"
                >
                  <h2 className="text-2xl font-bold text-primary-900 mb-6">Select Payment Method</h2>
                  
                  <div className="space-y-4">
                    <PaymentOption
                      id="jazzcash"
                      name="JazzCash"
                      icon={Smartphone}
                      color="bg-purple-600"
                      selected={paymentMethod === 'jazzcash'}
                      onSelect={setPaymentMethod}
                      description="Pay using your JazzCash mobile account"
                    />
                    <PaymentOption
                      id="easypaisa"
                      name="EasyPaisa"
                      icon={Wallet}
                      color="bg-green-600"
                      selected={paymentMethod === 'easypaisa'}
                      onSelect={setPaymentMethod}
                      description="Pay using your EasyPaisa mobile account"
                    />
                  </div>

                  <button
                    onClick={handleCreateOrder}
                    className="w-full mt-8 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-primary-500/30 transition-all btn-shine"
                  >
                    Continue
                  </button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-white rounded-3xl shadow-xl p-8"
                >
                  <h2 className="text-2xl font-bold text-primary-900 mb-2">
                    {paymentMethod === 'jazzcash' ? 'JazzCash Payment' : 'EasyPaisa Payment'}
                  </h2>
                  <p className="text-primary-600 mb-6">{orderDetails?.instructions}</p>

                  <div className="space-y-4">
                    {paymentMethod === 'jazzcash' ? (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-primary-700 mb-2">
                            JazzCash Mobile Number
                          </label>
                          <input
                            type="tel"
                            value={paymentData.jazzNumber}
                            onChange={(e) => setPaymentData({...paymentData, jazzNumber: e.target.value})}
                            placeholder="03XX-XXXXXXX"
                            className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-primary-700 mb-2">
                            CNIC (Last 6 digits)
                          </label>
                          <input
                            type="text"
                            value={paymentData.jazzCnic}
                            onChange={(e) => setPaymentData({...paymentData, jazzCnic: e.target.value})}
                            placeholder="XXXXXX"
                            maxLength={6}
                            className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-primary-700 mb-2">
                            EasyPaisa Mobile Number
                          </label>
                          <input
                            type="tel"
                            value={paymentData.easyNumber}
                            onChange={(e) => setPaymentData({...paymentData, easyNumber: e.target.value})}
                            placeholder="03XX-XXXXXXX"
                            className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-primary-700 mb-2">
                            OTP
                          </label>
                          <input
                            type="text"
                            value={paymentData.easyOtp}
                            onChange={(e) => setPaymentData({...paymentData, easyOtp: e.target.value})}
                            placeholder="Enter 6-digit OTP"
                            maxLength={6}
                            className="w-full px-4 py-3 border-2 border-primary-100 rounded-xl focus:border-primary-500 focus:outline-none"
                          />
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex gap-4 mt-8">
                    <button
                      onClick={() => setStep(1)}
                      className="flex-1 py-4 border-2 border-primary-200 text-primary-700 rounded-xl font-semibold hover:border-primary-400 transition-all"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleVerifyPayment}
                      disabled={isProcessing}
                      className="flex-1 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-primary-500/30 transition-all disabled:opacity-50 btn-shine"
                    >
                      {isProcessing ? 'Processing...' : 'Pay Now'}
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-3xl shadow-xl p-8 text-center"
                >
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-primary-900 mb-4">Payment Successful!</h2>
                  <p className="text-primary-600 mb-8">
                    You have successfully enrolled in {course.title}. Start learning now!
                  </p>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="px-8 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-primary-500/30 transition-all"
                  >
                    Go to Dashboard
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="md:col-span-2">
            <div className="bg-white rounded-3xl shadow-xl p-6 sticky top-24">
              <h3 className="text-lg font-bold text-primary-900 mb-4">Order Summary</h3>
              
              <div className="flex gap-4 mb-6">
                <img
                  src={course.thumbnail || '/placeholder-course.jpg'}
                  alt={course.title}
                  className="w-24 h-16 object-cover rounded-lg"
                />
                <div>
                  <h4 className="font-semibold text-primary-900 line-clamp-2">{course.title}</h4>
                  <p className="text-sm text-primary-500">{instructorDisplayName}</p>
                </div>
              </div>

              <div className="space-y-3 border-t border-primary-100 pt-4">
                <div className="flex justify-between text-primary-600">
                  <span>Original Price</span>
                  <span>PKR {course.price}</span>
                </div>
                {course.discountPrice && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-PKR {course.price - course.discountPrice}</span>
                  </div>
                )}
                <div className="flex justify-between text-xl font-bold text-primary-900 pt-3 border-t border-primary-100">
                  <span>Total</span>
                  <span>PKR {course.discountPrice || course.price}</span>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 text-sm text-primary-500">
                <Lock className="w-4 h-4" />
                <span>Secure SSL Encryption</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function PaymentOption({ id, name, icon: Icon, color, selected, onSelect, description }) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(id)}
      className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${
        selected
          ? 'border-primary-500 bg-primary-50'
          : 'border-primary-100 hover:border-primary-300'
      }`}
    >
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-bold text-primary-900">{name}</h3>
            {selected && <CheckCircle className="w-5 h-5 text-primary-500" />}
          </div>
          <p className="text-sm text-primary-600">{description}</p>
        </div>
      </div>
    </motion.div>
  )
}
