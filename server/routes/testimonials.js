import express from 'express';
import Testimonial from '../models/Testimonial.js';
import User from '../models/User.js';
import Course from '../models/Course.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Get approved testimonials (public)
router.get('/', async (req, res) => {
  try {
    const { limit = 6 } = req.query;
    const testimonials = await Testimonial.find({ status: 'approved', isApproved: true })
      .populate('course', 'title')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit, 10));

    res.json({ testimonials });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get purchased courses eligible for testimonial requests
router.get('/eligible-courses', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('enrolledCourses.course', 'title');
    if (!user) return res.status(401).json({ message: 'User not found' });

    const purchasedCourses = (user.enrolledCourses || [])
      .map((enrollment) => enrollment.course)
      .filter(Boolean);

    const existingRequests = await Testimonial.find({ user: req.user._id }).select('course');
    const requestedCourseIds = new Set(existingRequests.map((t) => t.course.toString()));

    const eligibleCourses = purchasedCourses
      .filter((course) => !requestedCourseIds.has(course._id.toString()))
      .map((course) => ({ _id: course._id, title: course.title }));

    res.json({ eligibleCourses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add testimonial request (logged-in + purchased-course users only)
router.post('/', auth, async (req, res) => {
  try {
    const { name, role, location, feedback, impact, courseId } = req.body;

    if (!name || !role || !feedback || !courseId) {
      return res.status(400).json({ message: 'Name, role, feedback and course are required' });
    }

    const [user, course] = await Promise.all([
      User.findById(req.user._id).select('enrolledCourses'),
      Course.findById(courseId).select('_id title')
    ]);

    if (!user) return res.status(401).json({ message: 'User not found' });
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const hasPurchased = (user.enrolledCourses || []).some(
      (entry) => entry.course.toString() === courseId
    );

    if (!hasPurchased) {
      return res.status(403).json({ message: 'You can request testimonial only for purchased courses' });
    }

    const existing = await Testimonial.findOne({ user: req.user._id, course: courseId });
    if (existing) {
      return res.status(400).json({ message: 'Testimonial request already submitted for this course' });
    }

    const testimonial = await Testimonial.create({
      user: req.user._id,
      course: courseId,
      name,
      role,
      location,
      feedback,
      impact,
      status: 'pending',
      isApproved: false
    });

    res.status(201).json({
      message: 'Testimonial request submitted. Awaiting admin approval.',
      testimonial
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
