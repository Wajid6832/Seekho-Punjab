import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  amount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['jazzcash', 'easypaisa', 'card'], required: true },
  paymentStatus: { type: String, enum: ['pending', 'completed', 'rejected', 'failed', 'refunded'], default: 'pending' },
  transactionId: { type: String },
  paidAt: { type: Date }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
