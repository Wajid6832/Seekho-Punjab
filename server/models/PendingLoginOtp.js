import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const pendingLoginOtpSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  otpHash: { type: String, required: true },
  requiresPasswordChange: { type: Boolean, default: false },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
}, { timestamps: true })

pendingLoginOtpSchema.statics.hashOtp = async function hashOtp(otp) {
  return bcrypt.hash(otp, 10)
}

pendingLoginOtpSchema.methods.verifyOtp = async function verifyOtp(otp) {
  return bcrypt.compare(otp, this.otpHash)
}

export default mongoose.model('PendingLoginOtp', pendingLoginOtpSchema)
