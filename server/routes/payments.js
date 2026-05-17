import express from 'express';
import Order from '../models/Order.js';
import Course from '../models/Course.js';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
const LIVE_SALE_PRICE = 1899;

// Create Payment Intent (JazzCash/EasyPaisa simulation)
router.post('/create-order', auth, async (req, res) => {
  try {
    const { courseId, paymentMethod } = req.body;
    
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    
    const order = await Order.create({
      user: req.user.id,
      course: courseId,
      amount: LIVE_SALE_PRICE,
      paymentMethod,
      paymentStatus: 'pending'
    });
    
    // Simulate payment processing
    res.json({
      orderId: order._id,
      amount: order.amount,
      paymentMethod,
      instructions: getPaymentInstructions(paymentMethod, order.amount)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Verify Payment (Simulation)
router.post('/verify', auth, async (req, res) => {
  try {
    const { orderId, transactionId } = req.body;
    
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    
    // Simulate verification: payment is verified, but admin still needs to accept/reject
    order.paymentStatus = 'pending';
    order.transactionId = transactionId || 'TXN' + Date.now();
    order.paidAt = new Date();
    await order.save();
    
    // Enroll user in course
    await User.findByIdAndUpdate(req.user.id, {
      $push: {
        enrolledCourses: {
          course: order.course,
          enrolledAt: new Date()
        }
      }
    });
    
    // Update course students count
    await Course.findByIdAndUpdate(order.course, {
      $inc: { totalStudents: 1 }
    });
    
    res.json({ message: 'Payment successful', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get User's Orders
router.get('/my-orders', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('course', 'title thumbnail')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

function getPaymentInstructions(method, amount) {
  const instructions = {
    jazzcash: `
      1. Open JazzCash App
      2. Send PKR ${amount} to: 03XX-XXXXXXX
      3. Use reference: SEEKHO${Date.now()}
      4. Enter transaction ID below
    `,
    easypaisa: `
      1. Open EasyPaisa App
      2. Send PKR ${amount} to: 03XX-XXXXXXX
      3. Use reference: SEEKHO${Date.now()}
      4. Enter transaction ID below
    `
  };
  return instructions[method];
}

export default router;
