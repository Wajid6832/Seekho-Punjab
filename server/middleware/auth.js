import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const MASTER_ADMIN_EMAIL = (process.env.MASTER_ADMIN_EMAIL || 'admin@seekhopunjab.com').toLowerCase();
const isMasterAdmin = (user) => user?.role === 'admin' && String(user.email || '').trim().toLowerCase() === MASTER_ADMIN_EMAIL;

export const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Access denied' });
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'seekhopunjabsecret');
    req.user = await User.findById(decoded.id).select('-password');
    
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

export const adminOnly = (req, res, next) => {
  if (!isMasterAdmin(req.user)) {
    return res.status(403).json({ message: 'Only the master admin account can access the admin panel' });
  }
  next();
};
