import dotenv from 'dotenv';
// Load environment variables FIRST
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import passport from 'passport';
import session from 'express-session';

import authRoutes from './routes/auth.js';
import courseRoutes from './routes/courses.js';
import paymentRoutes from './routes/payments.js';
import userRoutes from './routes/users.js';
import adminRoutes from './routes/admin.js';
import testimonialRoutes from './routes/testimonials.js';

import User from './models/User.js';
import Course from './models/Course.js';

const app = express();
app.set('trust proxy', 1);

const isProduction = process.env.NODE_ENV === 'production';

// CORS configuration
const configuredOrigins = (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOriginResolver = (origin, callback) => {
  if (!origin || (!isProduction && configuredOrigins.length === 0)) {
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
    secure: isProduction, 
    sameSite: isProduction ? 'none' : 'lax', 
    maxAge: 24 * 60 * 60 * 1000
  }
}));

app.use(passport.initialize());
app.use(passport.session());

// --- Database Connection (Fixed for Hostinger) ---
async function startDatabase() {
  const uri = process.env.MONGODB_URI;

  if (uri) {
    console.log('🌐 Connecting to MongoDB Atlas...');
    return mongoose.connect(uri);
  }

  if (isProduction) {
    
    console.error('❌ ERROR: MONGODB_URI is missing in production environment variables!');
    throw new Error('MONGODB_URI is required in production');
  }

 
  console.log('🧠 Starting local in-memory MongoDB...');
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const mongoServer = await MongoMemoryServer.create();
  return mongoose.connect(mongoServer.getUri());
}

startDatabase()
  .then(async () => {
    console.log('✅ MongoDB Connected');
    await ensureDefaultAdmin();
    await ensureHotNowCourses();
  })
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err);
    // Don't exit immediately on Hostinger to allow logs to capture the error
    setTimeout(() => process.exit(1), 5000);
  });

// --- Default Admin Logic ---
async function ensureDefaultAdmin() {
  const adminEmail = process.env.MASTER_ADMIN_EMAIL || 'admin@seekhopunjab.com';
  try {
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      await User.create({
        name: process.env.MASTER_ADMIN_NAME || 'Master Admin',
        email: adminEmail,
        password: process.env.MASTER_ADMIN_PASSWORD || 'Admin@12345',
        phone: process.env.MASTER_ADMIN_PHONE || '+923000000000',
        role: 'admin',
        socialProvider: 'local'
      });
      console.log(`✅ Master admin created: ${adminEmail}`);
    } else {
      console.log(`✅ Master admin checked: ${adminEmail}`);
    }
  } catch (e) {
    console.error("Admin setup error:", e.message);
  }
}

// --- Courses Seed Logic ---
async function ensureHotNowCourses() {
    try {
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
      
    } catch (e) {
        console.error("Course seeding error:", e.message);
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

// Port Management (Hostinger compatible)
const PORT = process.env.PORT || 8080; 
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});