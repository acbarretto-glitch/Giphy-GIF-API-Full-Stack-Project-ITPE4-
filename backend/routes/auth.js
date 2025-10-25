const express = require('express');
const router = express.Router();
const User = require('../models/User');
const supabase = require('../config/supabase');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const authMiddleware = require('../middleware/auth');

// Register a new user
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const user = new User({
      username,
      email,
      password: hashedPassword
    });

    const newUser = await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { _id: newUser._id, username: newUser.username, email: newUser.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email
      }
    });
  } catch (error) {
    if (error.message.includes('already exists')) {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
});

// Login user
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
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Enforce account status
    if (user.status === 'banned') {
      return res.status(403).json({ message: 'Account banned' });
    }
    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Account suspended' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      // Increment failed login count
      try {
        await supabase
          .from('users')
          .update({ failed_login_count: (user.failedLoginCount || 0) + 1 })
          .eq('id', user._id);
      } catch (e) {
        // Ignore counter update failures
      }
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Reset failed login count and update last login time
    try {
      await supabase
        .from('users')
        .update({ failed_login_count: 0, last_login_at: new Date().toISOString() })
        .eq('id', user._id);
    } catch (e) {
      // Ignore counter update failures
    }

    // Generate JWT token
    const token = jwt.sign(
      { _id: user._id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user profile (protected route)
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        createdAt: req.user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user profile (protected route)
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { username, email } = req.body;
    
    // Validate input
    if (!username && !email) {
      return res.status(400).json({ message: 'Username or email is required' });
    }
    
    // Check if email already exists (if updating email)
    if (email) {
      const existingUser = await User.findOne({ email });
      if (existingUser && existingUser._id !== req.user._id) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }
    
    // Check if username already exists (if updating username)
    if (username) {
      const existingUser = await User.findOne({ username });
      if (existingUser && existingUser._id !== req.user._id) {
        return res.status(400).json({ message: 'Username already in use' });
      }
    }
    
    // Update user in database
    const { data, error } = await supabase
      .from('users')
      .update({ username, email })
      .eq('id', req.user._id)
      .select();

    if (error) {
      throw new Error(error.message);
    }

    if (data && data.length > 0) {
      res.json({
        message: 'Profile updated successfully',
        user: {
          id: data[0].id,
          username: data[0].username,
          email: data[0].email,
          createdAt: data[0].created_at
        }
      });
    } else {
      throw new Error('Failed to update user');
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get list of users (for chat functionality)
router.get('/users', authMiddleware, async (req, res) => {
  try {
    // Get all users from database
    const { data, error } = await supabase
      .from('users')
      .select('id, username, email, created_at');

    if (error) {
      throw new Error(error.message);
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get specific user info
router.get('/users/:id', authMiddleware, async (req, res) => {
  try {
    // Get specific user from database
    const { data, error } = await supabase
      .from('users')
      .select('id, username, email, created_at')
      .eq('id', req.params.id)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;