import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const isAdminUser = (user) => user?.role === 'admin';

export const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Access denied' });
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'seekhopunjabsecret');
    const userId = decoded?.id || decoded?._id || decoded?.userId;
    req.user = await User.findById(userId).select('-password');
    
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

export const adminOnly = (req, res, next) => {
  if (!isAdminUser(req.user)) {
    return res.status(403).json({ message: 'Only admin accounts can access the admin panel' });
  }
  next();
};
