import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import passport from 'passport';
import session from 'express-session';
import { MongoMemoryServer } from 'mongodb-memory-server';

import authRoutes from './routes/auth.js';
import courseRoutes from './routes/courses.js';
import paymentRoutes from './routes/payments.js';
import userRoutes from './routes/users.js';
import adminRoutes from './routes/admin.js';
import testimonialRoutes from './routes/testimonials.js';
import User from './models/User.js';
import Course from './models/Course.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'seekhopunjabsecret',
  resave: false,
  saveUninitialized: false
}));
app.use(passport.initialize());
app.use(passport.session());

// Database Connection
async function startDatabase() {
  const uri = process.env.MONGODB_URI;

  if (uri) {
    return mongoose.connect(uri);
  }

  const mongoServer = await MongoMemoryServer.create({ binary: { version: '7.0.5' } });
  const memoryUri = mongoServer.getUri();

  console.log('🧠 Using in-memory MongoDB for local development');
  return mongoose.connect(memoryUri);
}

startDatabase()
  .then(async () => {
    console.log('✅ MongoDB Connected');
    await ensureHotNowCourses();
  })
  .catch(err => console.error('MongoDB Error:', err));

async function ensureHotNowCourses() {
  const instructorEmail = 'hotnow.instructor@seekhopunjab.local';

  let instructor = await User.findOne({ email: instructorEmail });
  if (!instructor) {
    instructor = await User.create({
      name: 'Hot Now Instructor',
      email: instructorEmail,
      password: 'HotNow@12345',
      role: 'instructor'
    });
  }

  const requiredCourses = [
    {
      title: 'Business Development Course',
      subtitle: 'Grow business with practical sales and expansion strategies',
      description: 'Learn business development fundamentals including lead generation, sales pipelines, partnership building, and customer retention strategies for real-world growth.',
      thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop',
      category: 'Business',
      level: 'beginner',
      language: 'Urdu',
      price: 4500,
      discountPrice: 2999,
      requirements: ['Basic communication skills', 'Interest in business growth'],
      whatYouWillLearn: ['Lead generation strategies', 'Sales funnel setup', 'Partnership outreach', 'Client retention techniques'],
      tags: ['business', 'sales', 'growth'],
      totalLectures: 0,
      totalDuration: 0,
      isPublished: true,
      isApproved: true
    },
    {
      title: 'Internship Preparation Course',
      subtitle: 'Get internship-ready with CV, interview, and workplace skills',
      description: 'Prepare for internships with complete guidance on resume building, LinkedIn optimization, interview preparation, communication, and professional workflow readiness.',
      thumbnail: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&auto=format&fit=crop',
      category: 'Career',
      level: 'beginner',
      language: 'Urdu',
      price: 3500,
      discountPrice: 2299,
      requirements: ['Final year student or fresh graduate', 'Basic computer literacy'],
      whatYouWillLearn: ['CV and portfolio setup', 'Internship application strategy', 'Mock interview practice', 'Workplace communication'],
      tags: ['internship', 'career', 'interview'],
      totalLectures: 0,
      totalDuration: 0,
      isPublished: true,
      isApproved: true
    }
  ];

  for (const courseData of requiredCourses) {
    const existing = await Course.findOne({ title: courseData.title });
    if (existing) {
      continue;
    }

    await Course.create({
      ...courseData,
      instructor: instructor._id,
      sections: []
    });
  }
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/testimonials', testimonialRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Seekho Punjab API Running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
