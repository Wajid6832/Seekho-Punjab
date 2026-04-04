import mongoose from 'mongoose';

const loginHistorySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  selfieImage: { type: String },
  loginMethod: { type: String, enum: ['email', 'google', 'facebook'], default: 'email' },
  deviceInfo: { type: String, default: '' },
  ipAddress: { type: String, default: '' },
  loginStatus: { type: String, enum: ['success', 'failed', 'selfie-required'], default: 'success' },
  failureReason: { type: String, default: '' },
  loginTime: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('LoginHistory', loginHistorySchema);
