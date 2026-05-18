import express from 'express';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Order from '../models/Order.js';
import Testimonial from '../models/Testimonial.js';
import { auth, adminOnly } from '../middleware/auth.js';

const router = express.Router();
const LIVE_SALE_PRICE = 1899;

const withLiveSalePrice = (course) => {
  const plain = typeof course?.toObject === 'function' ? course.toObject() : course;
  return { ...plain, discountPrice: LIVE_SALE_PRICE };
};

// Get Dashboard Stats
router.get('/stats', auth, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCourses = await Course.countDocuments();
    const totalOrders = await Order.countDocuments({ paymentStatus: 'completed' });

    const revenue = await Order.aggregate([
      { $match: { paymentStatus: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const monthlyRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'completed' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          revenue: { $sum: '$amount' }
        }
      },
      { $sort: { _id: -1 } },
      { $limit: 6 }
    ]);

    res.json({
      totalUsers,
      totalCourses,
      totalOrders,
      totalRevenue: revenue[0]?.total || 0,
      monthlyRevenue
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get All Users
router.get('/users', auth, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==========================================
// FEATURE 1: GET SINGLE USER DETAILS (FIX FOR 404)
// ==========================================
router.get('/users/:id', auth, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User database mein nahi mila' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Pending Courses (For Approval)
router.get('/pending-courses', auth, adminOnly, async (req, res) => {
  try {
    const courses = await Course.find({ isApproved: false })
      .populate('instructor', 'name email');
    res.json(courses.map(withLiveSalePrice));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get All Courses (Admin)
router.get('/courses', auth, adminOnly, async (req, res) => {
  try {
    const courses = await Course.find()
      .populate('instructor', 'name email');
    res.json(courses.map(withLiveSalePrice));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Approve Course
router.put('/approve-course/:id', auth, adminOnly, async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { isApproved: true, isPublished: true },
      { new: true }
    );
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Reorder Courses
router.put('/courses/reorder', auth, adminOnly, async (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ message: 'orderedIds array is required' });
    }
    const bulkOps = orderedIds.map((id, index) => ({
      updateOne: { filter: { _id: id }, update: { $set: { sortOrder: index } } }
    }));
    await Course.bulkWrite(bulkOps);
    res.json({ message: 'Courses reordered successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Course (Admin)
router.put('/courses/:id', auth, adminOnly, async (req, res) => {
  try {
    const updates = { ...req.body }
    delete updates.instructor

    const course = await Course.findByIdAndUpdate(req.params.id, updates, { new: true })
    if (!course) return res.status(404).json({ message: 'Course not found' })
    res.json(course)
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Instructor Profile (Admin)
router.put('/instructors/:id', auth, adminOnly, async (req, res) => {
  try {
    const { name, avatar, bio } = req.body;

    const instructor = await User.findOne({ _id: req.params.id, role: 'instructor' });
    if (!instructor) {
      return res.status(404).json({ message: 'Instructor not found' });
    }

    if (typeof name === 'string') {
      instructor.name = name.trim();
    }

    if (typeof avatar === 'string') {
      instructor.avatar = avatar.trim();
    }

    if (typeof bio === 'string') {
      instructor.bio = bio.trim();
    }

    if (!instructor.name) {
      return res.status(400).json({ message: 'Instructor name is required' });
    }
    await instructor.save();

    res.json({
      _id: instructor._id,
      name: instructor.name,
      email: instructor.email,
      avatar: instructor.avatar,
      bio: instructor.bio,
      role: instructor.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get All Orders
router.get('/orders', auth, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('course', 'title')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==========================================
// FEATURE 2: ADMIN ORDER APPROVAL (ACCEPT / REJECT)
// ==========================================
// Order Accept Route
router.put('/orders/:id/accept', auth, adminOnly, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus: 'completed' },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order nahi mila' });
    res.json({ message: 'Order successfully accepted', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Order Reject Route
router.put('/orders/:id/reject', auth, adminOnly, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus: 'rejected' },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order nahi mila' });
    res.json({ message: 'Order successfully rejected', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get All Testimonials (Admin)
router.get('/testimonials', auth, adminOnly, async (req, res) => {
  try {
    const testimonials = await Testimonial.find()
      .populate('user', 'name email')
      .populate('course', 'title')
      .sort({ createdAt: -1 });
    res.json(testimonials);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Approve Testimonial
router.put('/testimonials/:id/approve', auth, adminOnly, async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', isApproved: true },
      { new: true }
    );
    if (!testimonial) return res.status(404).json({ message: 'Testimonial not found' });
    res.json(testimonial);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Reject Testimonial
router.put('/testimonials/:id/reject', auth, adminOnly, async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', isApproved: false },
      { new: true }
    );
    if (!testimonial) return res.status(404).json({ message: 'Testimonial not found' });
    res.json(testimonial);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete User
router.delete('/users/:id', auth, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
