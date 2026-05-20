import express from 'express';
import jwt from 'jsonwebtoken';
import passport from 'passport';
import nodemailer from 'nodemailer';
import twilio from 'twilio';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import User from '../models/User.js';
import LoginHistory from '../models/LoginHistory.js';
import PendingSignup from '../models/PendingSignup.js';
import PendingPasswordReset from '../models/PendingPasswordReset.js';
import PendingLoginOtp from '../models/PendingLoginOtp.js';
import { compareSelfies } from '../utils/selfieVerification.js';
import { encryptText, decryptText } from '../utils/crypto.js';

const router = express.Router();

const MASTER_ADMIN_EMAIL = (process.env.MASTER_ADMIN_EMAIL || 'admin@seekhopunjab.com').toLowerCase();
const MASTER_ADMIN_PASSWORD = process.env.MASTER_ADMIN_PASSWORD || 'Admin@12345';
const FRONTEND_URL =
  process.env.FRONTEND_URL ||
  (process.env.NODE_ENV === 'production' ? 'https://seekhopunjab.com' : 'http://localhost:5173');

const SELFIE_FAILURE_THRESHOLD = 3;
const LOGIN_OTP_EXPIRY_MINUTES = 10;

// Helper function to check if Google OAuth is configured
const isGoogleOAuthConfigured = () => {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
};

// Get Google credentials
const getGoogleCredentials = () => ({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET
});

const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

const normalizeEmail = (value = '') => String(value).trim().toLowerCase();
const normalizePhone = (value = '') => String(value).replace(/[^\d+]/g, '').trim();
const generateOtp = () => `${Math.floor(100000 + Math.random() * 900000)}`;
const isMasterAdminEmail = (value = '') => normalizeEmail(value) === MASTER_ADMIN_EMAIL;
const isMasterAdminUser = (user) => user?.role === 'admin' && isMasterAdminEmail(user.email);
const resolveUserRole = (email = '') => (isMasterAdminEmail(email) ? 'admin' : 'student');

const sendOtpToPhone = async (phone, otp) => {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
    try {
      const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      await client.messages.create({
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone,
        body: `Your Seekho Punjab OTP is ${otp}. It expires in 10 minutes.`
      });
      return;
    } catch (twilioError) {
      console.error("❌ Twilio API Error:", twilioError.message);
    }
  } else {
    console.log("⚠️ Twilio variables missing in process.env!");
  }
  console.log(`[Dev Fallback] OTP for ${phone}: ${otp}`);
};

const sendOtpToEmail = async (email, otp) => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transport = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
      await transport.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: email,
        subject: 'Seekho Punjab Verification OTP',
        text: `Your Seekho Punjab OTP is ${otp}. It expires in 10 minutes.`,
        html: `<p>Your <strong>Seekho Punjab</strong> OTP is <strong>${otp}</strong>.</p><p>This OTP expires in 10 minutes.</p>`
      });
      return;
    } catch (emailError) {
      console.error("❌ Nodemailer SMTP Error:", emailError.message);
    }
  } else {
    console.log("⚠️ SMTP variables missing in process.env!");
  }
  console.log(`[Dev Fallback] OTP for ${email}: ${otp}`);
};

// JWT Helpers
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'seekhopunjabsecret',
    { expiresIn: '7d' }
  );
};

const generateSelfieChallengeToken = (user, requiresPasswordChange = false, selfieFailureCount = 0) => {
  return jwt.sign(
    { id: user._id, purpose: 'selfie-login', requiresPasswordChange, selfieFailureCount },
    process.env.JWT_SECRET || 'seekhopunjabsecret',
    { expiresIn: '15m' }
  );
};

const createLoginOtpChallenge = async (user, requiresPasswordChange = false) => {
  await PendingLoginOtp.deleteMany({ user: user._id });

  const otp = generateOtp();
  const otpHash = await PendingLoginOtp.hashOtp(otp);

  const pendingLoginOtp = await PendingLoginOtp.create({
    user: user._id,
    otpHash,
    requiresPasswordChange,
    expiresAt: new Date(Date.now() + LOGIN_OTP_EXPIRY_MINUTES * 60 * 1000)
  });

  return {
    pendingLoginOtp,
    otp,
    otpToken: pendingLoginOtp._id,
    debugOtp: process.env.NODE_ENV !== 'production' ? otp : undefined
  };
};

// Lazy initialization for Google Strategy
let googleStrategyInitialized = false;
const initializeGoogleStrategy = () => {
  if (googleStrategyInitialized || !isGoogleOAuthConfigured()) {
    return;
  }

  const creds = getGoogleCredentials();
  passport.use(new GoogleStrategy({
    clientID: creds.clientID,
    clientSecret: creds.clientSecret,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'https://seekhopunjab.com/api/auth/google/callback',
    proxy: true
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const email = normalizeEmail(profile.emails?.[0]?.value || '');
      const avatar = profile.photos?.[0]?.value || '';
      let user = await User.findOne({
        $or: [
          { socialId: profile.id, socialProvider: 'google' },
          { email }
        ]
      });

      if (!user) {
        user = await User.create({
          name: profile.displayName,
          email,
          avatar,
          socialProvider: 'google',
          socialId: profile.id,
          role: resolveUserRole(email)
        });
      } else {
        user.name = user.name || profile.displayName;
        user.email = user.email || email;
        user.avatar = avatar || user.avatar;
        user.socialProvider = 'google';
        user.socialId = profile.id;
        user.role = resolveUserRole(user.email || email);
        await user.save();
      }
      done(null, user);
    } catch (error) {
      done(error, false);
    }
  }));

  googleStrategyInitialized = true;
};

// Facebook Strategy
passport.use(new FacebookStrategy({
  clientID: process.env.FACEBOOK_APP_ID || 'your-facebook-app-id',
  clientSecret: process.env.FACEBOOK_APP_SECRET || 'your-facebook-secret',
  callbackURL: '/api/auth/facebook/callback',
  profileFields: ['id', 'displayName', 'photos', 'email']
}, async (accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ socialId: profile.id, socialProvider: 'facebook' });

    if (!user) {
      user = await User.create({
        name: profile.displayName,
        email: profile.emails ? profile.emails[0].value : `${profile.id}@facebook.com`,
        avatar: profile.photos ? profile.photos[0].value : '',
        socialProvider: 'facebook',
        socialId: profile.id
      });
    }
    done(null, user);
  } catch (error) {
    done(error, false);
  }
}));

// Local Login Route
router.post('/login', async (req, res) => {
  try {
    const { identifier, email, password } = req.body;
    const lookupValue = String(identifier || email || '').trim();
    const normalizedEmailVal = normalizeEmail(lookupValue);
    const normalizedPhoneVal = normalizePhone(lookupValue);

    const user = await User.findOne({
      $or: [
        { email: normalizedEmailVal },
        { phone: normalizedPhoneVal }
      ]
    });

    if (!user || !user.password) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const requiresPasswordChange = isMasterAdminUser(user) && password === MASTER_ADMIN_PASSWORD;

    if (user.selfieImage) {
      const verificationToken = generateSelfieChallengeToken(user, requiresPasswordChange);
      await LoginHistory.create({
        user: user._id,
        loginMethod: 'email',
        loginStatus: 'selfie-required',
        ipAddress: req.ip || req.connection.remoteAddress || '',
        deviceInfo: req.headers['user-agent'] || ''
      });
      return res.json({
        requiresSelfieVerification: true,
        requiresPasswordChange,
        verificationToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        }
      });
    }

    const token = generateToken(user);
    await LoginHistory.create({
      user: user._id,
      loginMethod: 'email',
      loginStatus: 'success',
      ipAddress: req.ip || req.connection.remoteAddress || '',
      deviceInfo: req.headers['user-agent'] || ''
    });
    
    return res.json({
      success: true,
      token,
      requiresPasswordChange,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Verify Selfie Login Route
router.post('/verify-selfie-login', async (req, res) => {
  const { verificationToken, selfieImage } = req.body;

  if (!verificationToken || !selfieImage) {
    return res.status(400).json({ message: 'Verification token and selfie are required' });
  }

  let decoded;
  try {
    decoded = jwt.verify(verificationToken, process.env.JWT_SECRET || 'seekhopunjabsecret');
  } catch (error) {
    return res.status(401).json({ message: 'Selfie verification token expired or invalid' });
  }

  if (decoded.purpose !== 'selfie-login') {
    return res.status(401).json({ message: 'Invalid verification token' });
  }

  try {
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    if (!user.selfieImage) {
      return res.status(400).json({ message: 'Selfie enrollment not found for this account' });
    }

    const requiresPasswordChange = Boolean(decoded.requiresPasswordChange);
    const selfieFailureCount = Number(decoded.selfieFailureCount || 0);

    const comparison = await compareSelfies(user.selfieImage, selfieImage);
    if (!comparison.isMatch) {
      await LoginHistory.create({
        user: user._id,
        selfieImage: selfieImage,
        loginMethod: 'email',
        loginStatus: 'failed',
        failureReason: 'Selfie verification failed',
        ipAddress: req.ip || req.connection.remoteAddress || '',
        deviceInfo: req.headers['user-agent'] || ''
      });

      const nextSelfieFailureCount = selfieFailureCount + 1;
      const updatedVerificationToken = generateSelfieChallengeToken(user, requiresPasswordChange, nextSelfieFailureCount);

      if (nextSelfieFailureCount >= SELFIE_FAILURE_THRESHOLD) {
        return res.status(200).json({
          success: false,
          requiresSelfieVerification: true,
          message: 'Selfie verification failed multiple times. Send an OTP to your email to continue.',
          similarity: comparison.similarity,
          otpVerificationAvailable: true,
          attemptsLeft: 0,
          verificationToken: updatedVerificationToken
        });
      }

      return res.status(200).json({
        success: false,
        message: 'Selfie verification failed. Please try again.',
        similarity: comparison.similarity,
        attemptsLeft: Math.max(SELFIE_FAILURE_THRESHOLD - nextSelfieFailureCount, 0),
        verificationToken: updatedVerificationToken
      });
    }

    await PendingLoginOtp.deleteMany({ user: user._id });

    user.selfieVerifiedAt = new Date();
    await user.save();

    await LoginHistory.create({
      user: user._id,
      selfieImage: selfieImage,
      loginMethod: 'email',
      loginStatus: 'success',
      ipAddress: req.ip || req.connection.remoteAddress || '',
      deviceInfo: req.headers['user-agent'] || ''
    });

    const token = generateToken(user);
    return res.json({
      success: true,
      token,
      requiresPasswordChange,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Selfie verification failed' });
  }
});

// Request Login OTP Route
router.post('/request-login-otp', async (req, res) => {
  try {
    const { verificationToken } = req.body;

    if (!verificationToken) {
      return res.status(400).json({ message: 'Verification token is required' });
    }

    let decoded;
    try {
      decoded = jwt.verify(verificationToken, process.env.JWT_SECRET || 'seekhopunjabsecret');
    } catch (error) {
      return res.status(401).json({ message: 'Selfie verification token expired or invalid' });
    }

    if (decoded.purpose !== 'selfie-login') {
      return res.status(401).json({ message: 'Invalid verification token' });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.email) {
      return res.status(400).json({ message: 'Email address not found for this account' });
    }

    const requiresPasswordChange = Boolean(decoded.requiresPasswordChange);
    const loginOtpChallenge = await createLoginOtpChallenge(user, requiresPasswordChange);
    await sendOtpToEmail(user.email, loginOtpChallenge.otp);

    return res.status(200).json({
      success: true,
      message: 'OTP sent to your registered email address',
      otpToken: loginOtpChallenge.otpToken,
      debugOtp: loginOtpChallenge.debugOtp
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Verify Login OTP Route
router.post('/verify-login-otp', async (req, res) => {
  try {
    const { otpToken, otp } = req.body;

    if (!otpToken || !otp) {
      return res.status(400).json({ message: 'OTP token and OTP are required' });
    }

    const pendingLoginOtp = await PendingLoginOtp.findById(otpToken);
    if (!pendingLoginOtp) {
      return res.status(400).json({ message: 'OTP session expired. Please login again.' });
    }

    if (pendingLoginOtp.expiresAt.getTime() < Date.now()) {
      await pendingLoginOtp.deleteOne();
      return res.status(400).json({ message: 'OTP expired. Please login again.' });
    }

    const otpMatched = await pendingLoginOtp.verifyOtp(String(otp).trim());
    if (!otpMatched) {
      pendingLoginOtp.attempts += 1;
      await pendingLoginOtp.save();
      return res.status(401).json({ message: 'Invalid OTP' });
    }

    const user = await User.findById(pendingLoginOtp.user);
    if (!user) {
      await pendingLoginOtp.deleteOne();
      return res.status(404).json({ message: 'User not found' });
    }

    user.selfieVerifiedAt = new Date();
    await user.save();

    await PendingLoginOtp.deleteOne({ _id: pendingLoginOtp._id });

    await LoginHistory.create({
      user: user._id,
      loginMethod: 'email',
      loginStatus: 'success',
      ipAddress: req.ip || req.connection.remoteAddress || '',
      deviceInfo: req.headers['user-agent'] || ''
    });

    const token = generateToken(user);
    return res.json({
      success: true,
      token,
      requiresPasswordChange: Boolean(pendingLoginOtp.requiresPasswordChange),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Local Register Route
router.post('/register/request-otp', async (req, res) => {
  try {
    const { name, email, phone, password, selfieImage } = req.body;

    const normalizedEmailVal = normalizeEmail(email);
    const normalizedPhoneVal = normalizePhone(phone);

    if (!name || !normalizedEmailVal || !normalizedPhoneVal || !password || !selfieImage) {
      return res.status(400).json({ message: 'Name, email, phone, password, and selfie are required' });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: normalizedEmailVal },
        { phone: normalizedPhoneVal }
      ]
    });

    if (existingUser) {
      return res.status(400).json({ message: 'Email or phone already registered' });
    }

    await PendingSignup.deleteMany({
      $or: [
        { email: normalizedEmailVal },
        { phone: normalizedPhoneVal }
      ]
    });

    const otp = generateOtp();
    const otpHash = await PendingSignup.hashOtp(otp);

    const pendingSignup = await PendingSignup.create({
      name,
      email: normalizedEmailVal,
      phone: normalizedPhoneVal,
      passwordEncrypted: encryptText(password),
      selfieImageEncrypted: encryptText(selfieImage),
      otpHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    await Promise.all([
      sendOtpToPhone(normalizedPhoneVal, otp),
      sendOtpToEmail(normalizedEmailVal, otp)
    ]);

    return res.status(200).json({
      success: true,
      message: 'OTP sent to your email and phone number',
      otpToken: pendingSignup._id,
      debugOtp: process.env.NODE_ENV !== 'production' ? otp : undefined
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post('/register/verify-otp', async (req, res) => {
  try {
    const { otpToken, otp } = req.body;

    if (!otpToken || !otp) {
      return res.status(400).json({ message: 'OTP token and OTP are required' });
    }

    const pendingSignup = await PendingSignup.findById(otpToken);
    if (!pendingSignup) {
      return res.status(400).json({ message: 'OTP session expired. Please sign up again.' });
    }

    if (pendingSignup.expiresAt.getTime() < Date.now()) {
      await pendingSignup.deleteOne();
      return res.status(400).json({ message: 'OTP expired. Please request a new OTP.' });
    }

    const otpMatched = await pendingSignup.verifyOtp(String(otp).trim());
    if (!otpMatched) {
      pendingSignup.attempts += 1;
      await pendingSignup.save();
      return res.status(401).json({ message: 'Invalid OTP' });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: pendingSignup.email },
        { phone: pendingSignup.phone }
      ]
    });

    if (existingUser) {
      await pendingSignup.deleteOne();
      return res.status(400).json({ message: 'Email or phone already registered' });
    }

    const selfieImage = decryptText(pendingSignup.selfieImageEncrypted);
    const password = decryptText(pendingSignup.passwordEncrypted);

    const user = await User.create({
      name: pendingSignup.name,
      email: pendingSignup.email,
      phone: pendingSignup.phone,
      password,
      selfieImage,
      selfieVerifiedAt: new Date(),
      socialProvider: 'local',
      role: resolveUserRole(pendingSignup.email)
    });

    await pendingSignup.deleteOne();

    await LoginHistory.create({
      user: user._id,
      selfieImage,
      loginMethod: 'email',
      loginStatus: 'success',
      ipAddress: req.ip || req.connection.remoteAddress || '',
      deviceInfo: req.headers['user-agent'] || ''
    });

    const token = generateToken(user);
    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Forgot Password Route
router.post('/forgot-password/request-otp', async (req, res) => {
  try {
    const { identifier } = req.body;
    const lookupValue = String(identifier || '').trim();

    if (!lookupValue) {
      return res.status(400).json({ message: 'Email or phone is required' });
    }

    const normalizedEmailVal = normalizeEmail(lookupValue);
    const normalizedPhoneVal = normalizePhone(lookupValue);

    const user = await User.findOne({
      $or: [
        { email: normalizedEmailVal },
        { phone: normalizedPhoneVal }
      ]
    });

    if (!user || !user.password) {
      return res.status(200).json({
        success: true,
        message: 'If this account exists, an OTP has been sent.'
      });
    }

    const isEmailIdentifier = lookupValue.includes('@');
    const channel = isEmailIdentifier ? 'email' : 'phone';
    const destination = isEmailIdentifier ? user.email : user.phone;

    await PendingPasswordReset.deleteMany({ user: user._id });

    const otp = generateOtp();
    const otpHash = await PendingPasswordReset.hashOtp(otp);

    const pendingReset = await PendingPasswordReset.create({
      user: user._id,
      channel,
      destination,
      otpHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    if (channel === 'email') {
      await sendOtpToEmail(destination, otp);
    } else {
      await sendOtpToPhone(destination, otp);
    }

    return res.status(200).json({
      success: true,
      message: `OTP sent to your ${channel}`,
      otpToken: pendingReset._id,
      debugOtp: process.env.NODE_ENV !== 'production' ? otp : undefined
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post('/forgot-password/verify-otp', async (req, res) => {
  try {
    const { otpToken, otp, newPassword } = req.body;

    if (!otpToken || !otp || !newPassword) {
      return res.status(400).json({ message: 'OTP token, OTP, and new password are required' });
    }

    if (String(newPassword).length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters' });
    }

    const pendingReset = await PendingPasswordReset.findById(otpToken);
    if (!pendingReset) {
      return res.status(400).json({ message: 'OTP session expired. Please request a new OTP.' });
    }

    if (pendingReset.expiresAt.getTime() < Date.now()) {
      await pendingReset.deleteOne();
      return res.status(400).json({ message: 'OTP expired. Please request a new OTP.' });
    }

    const otpMatched = await pendingReset.verifyOtp(String(otp).trim());
    if (!otpMatched) {
      pendingReset.attempts += 1;
      await pendingReset.save();
      return res.status(401).json({ message: 'Invalid OTP' });
    }

    const user = await User.findById(pendingReset.user);
    if (!user) {
      await pendingReset.deleteOne();
      return res.status(404).json({ message: 'User not found' });
    }

    user.password = String(newPassword);
    await user.save();
    await pendingReset.deleteOne();

    return res.status(200).json({ success: true, message: 'Password reset successful. Please login.' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Google OAuth Routes
router.get('/google', (req, res, next) => {
  if (!isGoogleOAuthConfigured()) {
    return res.status(503).json({
      message: 'Google OAuth is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in server/.env and restart the server.'
    });
  }

  initializeGoogleStrategy();
  return passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});

router.get('/google/callback', (req, res, next) => {
  if (!isGoogleOAuthConfigured()) {
    return res.redirect(`${FRONTEND_URL}/login?socialError=google_not_configured`);
  }

  initializeGoogleStrategy();
  return passport.authenticate('google', { session: false }, (err, user) => {
    if (err || !user) {
      return res.redirect(`${FRONTEND_URL}/login?socialError=google_auth_failed`);
    }

    const token = generateToken(user);
    return res.redirect(`${FRONTEND_URL}/auth/callback?token=${token}&user=${encodeURIComponent(JSON.stringify(user))}`);
  })(req, res, next);
});

// Facebook OAuth Routes
router.get('/facebook', passport.authenticate('facebook', { scope: ['email'] }));
router.get('/facebook/callback',
  passport.authenticate('facebook', { session: false }),
  (req, res) => {
    const token = generateToken(req.user);
    res.redirect(`${FRONTEND_URL}/auth/callback?token=${token}&user=${encodeURIComponent(JSON.stringify(req.user))}`);
  }
);

// Get Current Profile
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'seekhopunjabsecret');
    const user = await User.findById(decoded.id).select('-password');

    return res.json(user);
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
});

export default router;