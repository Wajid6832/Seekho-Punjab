import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const pendingSignupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  passwordEncrypted: { type: String, required: true },
  selfieImageEncrypted: { type: String, required: true },
  otpHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
}, { timestamps: true });

pendingSignupSchema.statics.hashOtp = async function hashOtp(otp) {
  return bcrypt.hash(otp, 10);
};

pendingSignupSchema.methods.verifyOtp = async function verifyOtp(otp) {
  return bcrypt.compare(otp, this.otpHash);
};

export default mongoose.model('PendingSignup', pendingSignupSchema);
