const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Admin authentication middleware
const adminAuthMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }
    
    // Extract token
    const token = authHeader.replace('Bearer ', '');
    
    // Verify token with admin secret
    const decoded = jwt.verify(token, process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET || 'fallback_admin_secret');
    
    // Add user to request object
    const user = await User.findById(decoded._id);
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }
    
    // Check if user is admin
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }

    // Enforce account status on protected admin routes
    if (user.status === 'banned') {
      return res.status(403).json({ message: 'Admin account banned' });
    }
    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Admin account suspended' });
    }
    
    // Format user object to match what we need
    req.user = {
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      status: user.status,
      deletedAt: user.deletedAt,
      lastLoginAt: user.lastLoginAt,
      failedLoginCount: user.failedLoginCount,
      createdAt: user.createdAt
    };
    
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = adminAuthMiddleware;
