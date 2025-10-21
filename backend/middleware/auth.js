const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }
    
    // Extract token
    const token = authHeader.replace('Bearer ', '');
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
    
    // Add user to request object
    const user = await User.findById(decoded._id);
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }
    
    // Format user object to match what we need
    req.user = {
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role || 'user',
      createdAt: user.createdAt
    };
    
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = authMiddleware;