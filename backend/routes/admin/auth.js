const express = require('express');
const router = express.Router();
const User = require('../../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const adminAuthMiddleware = require('../../middleware/adminAuth');

// Admin login (separate from regular user login)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid admin credentials' });
    }

    // Check if user is admin
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid admin credentials' });
    }

    // Generate admin JWT token (with separate secret if available)
    const token = jwt.sign(
      { _id: user._id, username: user.username, email: user.email, role: user.role },
      process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET || 'fallback_admin_secret',
      { expiresIn: '24h' } // Shorter expiry for admin tokens
    );

    res.json({
      message: 'Admin login successful',
      token,
      admin: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Verify admin token and get admin profile
router.get('/profile', adminAuthMiddleware, async (req, res) => {
  try {
    res.json({
      admin: {
        id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        role: req.user.role,
        createdAt: req.user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Refresh admin token
router.post('/refresh', adminAuthMiddleware, async (req, res) => {
  try {
    // Generate new token
    const token = jwt.sign(
      { _id: req.user._id, username: req.user.username, email: req.user.email, role: req.user.role },
      process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET || 'fallback_admin_secret',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Token refreshed successfully',
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
