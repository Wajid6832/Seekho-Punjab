import express from 'express';
import Course from '../models/Course.js';
import Testimonial from '../models/Testimonial.js';
import User from '../models/User.js';
import mongoose from 'mongoose';
import { auth, adminOnly } from '../middleware/auth.js';

const router = express.Router();
const LIVE_SALE_PRICE = 1899;

const withLiveSalePrice = (course) => {
  const plain = typeof course?.toObject === 'function' ? course.toObject() : course;
  return { ...plain, discountPrice: LIVE_SALE_PRICE };
};

router.get('/', async (req, res) => {
  try {
    const { category, search, level, page = 1, limit = 12 } = req.query;
    const query = { isPublished: true, isApproved: true };

    if (category) query.category = category;
    if (level) query.level = level;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const courses = await Course.find(query)
      .populate('instructor', 'name avatar')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ sortOrder: 1, createdAt: -1 });

    const total = await Course.countDocuments(query);

    res.json({
      courses: courses.map(withLiveSalePrice),
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name avatar bio');

    if (!course) return res.status(404).json({ message: 'Course not found' });

    // Also include up to 3 random approved testimonials so they appear on the course detail page
    let testimonials = [];
    try {
      testimonials = await Testimonial.aggregate([
        { $match: { course: mongoose.Types.ObjectId(course._id), status: 'approved', isApproved: true } },
        { $sample: { size: 3 } }
      ]);
      // populate 'user' on aggregated docs
      await Testimonial.populate(testimonials, { path: 'user', select: 'name' });
    } catch (e) {
      // Fallback to a simple query if aggregate fails
      testimonials = await Testimonial.find({ course: course._id, status: 'approved', isApproved: true })
        .sort({ createdAt: -1 })
        .limit(3)
        .populate('user', 'name');
    }

    const coursePlain = typeof course?.toObject === 'function' ? course.toObject() : course;
    const mappedTestimonialRatings = (testimonials || []).map((t) => ({
      user: t.user || { name: t.name || 'Student' },
      rating: t.rating || 5,
      review: t.feedback || t.impact || t.review || t.name || '',
      createdAt: t.createdAt
    }));

    coursePlain.ratings = [...(coursePlain.ratings || []), ...mappedTestimonialRatings];

    res.json(withLiveSalePrice(coursePlain));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id/check-access', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('enrolledCourses role');
    if (!user) return res.status(401).json({ message: 'User not found' });

    if (user.role === 'admin' || user.role === 'instructor') {
      return res.json({ hasAccess: true });
    }

    const hasAccess = user.enrolledCourses.some(
      (entry) => entry.course.toString() === req.params.id
    );

    res.json({ hasAccess });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { instructorName, instructorAvatar, ...coursePayload } = req.body;
    const creator = await User.findById(req.user.id).select('name avatar');

    const course = await Course.create({
      ...coursePayload,
      instructor: req.user.id,
      instructorName: (typeof instructorName === 'string' && instructorName.trim()) || creator?.name || '',
      instructorAvatar: (typeof instructorAvatar === 'string' && instructorAvatar.trim()) || creator?.avatar || ''
    });
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findOneAndUpdate(
      { _id: req.params.id, instructor: req.user.id },
      req.body,
      { new: true }
    );
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: 'Course deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Return up to 3 random approved testimonials for a course
router.get('/:id/reviews', async (req, res) => {
  try {
    const testimonials = await Testimonial.aggregate([
      { $match: { course: mongoose.Types.ObjectId(req.params.id), status: 'approved', isApproved: true } },
      { $sample: { size: 3 } }
    ]);
    await Testimonial.populate(testimonials, { path: 'user', select: 'name' });
    return res.json({ testimonials });
  } catch (err) {
    try {
      const testimonials = await Testimonial.find({ course: req.params.id, status: 'approved', isApproved: true })
        .sort({ createdAt: -1 })
        .limit(3)
        .populate('user', 'name');
      return res.json({ testimonials });
    } catch (e) {
      return res.status(500).json({ message: e.message });
    }
  }
});

export default router;
