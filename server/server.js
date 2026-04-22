import dotenv from 'dotenv';

// Load environment variables FIRST, before any other imports that depend on them
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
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
import LoginHistory from './models/LoginHistory.js';
import Course from './models/Course.js';

const app = express();
app.set('trust proxy', 1);
const isProduction = process.env.NODE_ENV === 'production';
const configuredOrigins = (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOriginResolver = (origin, callback) => {
  if (!origin) {
    return callback(null, true);
  }

  if (!isProduction && configuredOrigins.length === 0) {
    return callback(null, true);
  }

  if (configuredOrigins.includes(origin)) {
    return callback(null, true);
  }

  return callback(new Error('Origin not allowed by CORS'));
};

// Middleware
app.use(cors({
  origin: corsOriginResolver,
  credentials: true
}));
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'seekhopunjabsecret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: true,   
    sameSite: 'none', 
    maxAge: 24 * 60 * 60 * 1000
  }
}));
app.use(passport.initialize());
app.use(passport.session());

// Database Connection
async function startDatabase() {
  const uri = process.env.MONGODB_URI;

  if (uri) {
    return mongoose.connect(uri);
  }

  if (isProduction) {
    throw new Error('MONGODB_URI is required in production');
  }

  const mongoServer = await MongoMemoryServer.create({ binary: { version: '7.0.5' } });
  const memoryUri = mongoServer.getUri();

  console.log('🧠 Using in-memory MongoDB for local development');
  return mongoose.connect(memoryUri);
}

startDatabase()
  .then(async () => {
    console.log('✅ MongoDB Connected');
    await ensureDefaultAdmin();
    await ensureHotNowCourses();
  })
  .catch(err => {
    console.error('MongoDB Error:', err);
    process.exit(1);
  });

async function ensureDefaultAdmin() {
  const adminName = process.env.MASTER_ADMIN_NAME || 'Master Admin';
  const adminEmail = process.env.MASTER_ADMIN_EMAIL || 'admin@seekhopunjab.com';
  const adminPassword = process.env.MASTER_ADMIN_PASSWORD || 'Admin@12345';
  const adminPhone = process.env.MASTER_ADMIN_PHONE || '+923000000000';

  await User.updateMany(
    {
      role: 'admin',
      email: { $ne: adminEmail }
    },
    {
      $set: { role: 'student' }
    }
  );

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      phone: adminPhone,
      role: 'admin',
      socialProvider: 'local'
    });
    console.log(`✅ Master admin created: ${adminEmail}`);
  } else {
    if (admin.role !== 'admin') {
      admin.role = 'admin';
      await admin.save();
    }
    console.log(`✅ Master admin already exists: ${adminEmail}`);
  }
}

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
    },
    {
      title: 'Freelancing Starter Course',
      subtitle: 'Start earning online with practical freelance skills and client outreach',
      description: 'Build a strong freelancing foundation with profile optimization, proposal writing, pricing strategy, and delivery workflows for platforms like Upwork and Fiverr.',
      thumbnail: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&auto=format&fit=crop',
      category: 'Freelancing',
      level: 'beginner',
      language: 'Urdu',
      price: 4000,
      discountPrice: 2499,
      requirements: ['Basic internet skills', 'Motivation to work independently'],
      whatYouWillLearn: ['Winning profile setup', 'Proposal writing basics', 'Client communication', 'Freelance pricing strategy'],
      tags: ['freelancing', 'remote-work', 'fiverr'],
      totalLectures: 0,
      totalDuration: 0,
      isPublished: true,
      isApproved: true
    },
    {
      title: 'Graphic Design Essentials',
      subtitle: 'Design social media posts, brand assets, and client-ready visuals',
      description: 'Learn graphic design principles, color use, typography, and layout composition while creating practical assets for businesses and digital marketing.',
      thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&auto=format&fit=crop',
      category: 'Design',
      level: 'beginner',
      language: 'English',
      price: 4200,
      discountPrice: 2799,
      requirements: ['Laptop or desktop', 'Interest in creative work'],
      whatYouWillLearn: ['Color and typography basics', 'Social media creatives', 'Branding assets', 'Client presentation design'],
      tags: ['design', 'graphics', 'branding'],
      totalLectures: 0,
      totalDuration: 0,
      isPublished: true,
      isApproved: true
    },
    {
      title: 'Digital Marketing Bootcamp',
      subtitle: 'Master social media, content planning, and campaign basics',
      description: 'Understand digital marketing channels, audience targeting, content calendars, paid ads basics, and performance tracking for business growth.',
      thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop',
      category: 'Marketing',
      level: 'beginner',
      language: 'Urdu',
      price: 4800,
      discountPrice: 3199,
      requirements: ['Basic social media familiarity'],
      whatYouWillLearn: ['Content planning', 'Campaign setup basics', 'Audience targeting', 'Marketing analytics overview'],
      tags: ['marketing', 'social-media', 'ads'],
      totalLectures: 0,
      totalDuration: 0,
      isPublished: true,
      isApproved: true
    },
    {
      title: 'Web Development Fundamentals',
      subtitle: 'Build responsive websites with HTML, CSS, and JavaScript basics',
      description: 'Start your web development journey with practical lessons on page structure, styling, responsive layouts, and interactive behavior using JavaScript.',
      thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&auto=format&fit=crop',
      category: 'Development',
      level: 'beginner',
      language: 'English',
      price: 5500,
      discountPrice: 3499,
      requirements: ['Basic computer skills'],
      whatYouWillLearn: ['HTML page structure', 'CSS layouts', 'Responsive design', 'JavaScript fundamentals'],
      tags: ['web-development', 'html', 'css', 'javascript'],
      totalLectures: 0,
      totalDuration: 0,
      isPublished: true,
      isApproved: true
    },
    {
      title: 'Shopify Store Launch Course',
      subtitle: 'Launch and manage an ecommerce store from setup to sales',
      description: 'Learn how to create a Shopify store, add products, optimize storefront design, and manage orders with a practical ecommerce workflow.',
      thumbnail: 'https://images.unsplash.com/photo-1556740749-887f6717d7e4?w=1200&auto=format&fit=crop',
      category: 'Ecommerce',
      level: 'beginner',
      language: 'Urdu',
      price: 5000,
      discountPrice: 3299,
      requirements: ['Interest in online selling'],
      whatYouWillLearn: ['Shopify setup', 'Product listing workflow', 'Theme customization', 'Store launch checklist'],
      tags: ['shopify', 'ecommerce', 'store'],
      totalLectures: 0,
      totalDuration: 0,
      isPublished: true,
      isApproved: true
    },
    {
      title: 'Video Editing Basics',
      subtitle: 'Create polished short videos for YouTube, reels, and clients',
      description: 'Learn the basics of trimming, transitions, captions, audio cleanup, and storytelling for social content and professional editing projects.',
      thumbnail: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1200&auto=format&fit=crop',
      category: 'Media',
      level: 'beginner',
      language: 'Urdu',
      price: 4300,
      discountPrice: 2899,
      requirements: ['Laptop for editing practice'],
      whatYouWillLearn: ['Editing workflow', 'Cuts and transitions', 'Subtitles and captions', 'Export settings'],
      tags: ['video-editing', 'media', 'reels'],
      totalLectures: 0,
      totalDuration: 0,
      isPublished: true,
      isApproved: true
    },
    {
      title: 'Amazon VA Training',
      subtitle: 'Learn product research, listings, and day-to-day VA operations',
      description: 'Prepare for Amazon virtual assistant work with product hunting, keyword basics, competitor research, and listing management workflows.',
      thumbnail: 'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?w=1200&auto=format&fit=crop',
      category: 'Ecommerce',
      level: 'intermediate',
      language: 'English',
      price: 6200,
      discountPrice: 3999,
      requirements: ['Basic ecommerce understanding', 'Spreadsheet familiarity'],
      whatYouWillLearn: ['Product research', 'Keyword research basics', 'Listing optimization', 'Amazon VA workflow'],
      tags: ['amazon-va', 'ecommerce', 'virtual-assistant'],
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
