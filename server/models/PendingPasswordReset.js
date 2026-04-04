import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const pendingPasswordResetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  channel: { type: String, enum: ['email', 'phone'], required: true },
  destination: { type: String, required: true },
  otpHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
}, { timestamps: true });

pendingPasswordResetSchema.statics.hashOtp = async function hashOtp(otp) {
  return bcrypt.hash(otp, 10);
};

pendingPasswordResetSchema.methods.verifyOtp = async function verifyOtp(otp) {
  return bcrypt.compare(otp, this.otpHash);
};

export default mongoose.model('PendingPasswordReset', pendingPasswordResetSchema);
