const express = require('express');
const router = express.Router();
const User = require('../../models/User');
const supabase = require('../../config/supabase');
const adminAuthMiddleware = require('../../middleware/adminAuth');
const bcrypt = require('bcryptjs');

// Apply admin authentication to all routes
router.use(adminAuthMiddleware);

// Get all users with pagination
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    // Get users with pagination
    const { data, error, count } = await supabase
      .from('users')
      .select('id, username, email, role, created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      throw new Error(error.message);
    }

    const users = data.map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      createdAt: user.created_at
    }));

    res.json({
      users,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user by ID
router.get('/users/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, username, email, role, created_at')
      .eq('id', req.params.id)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      id: data.id,
      username: data.username,
      email: data.email,
      role: data.role,
      createdAt: data.created_at
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user (change role, username, email)
router.put('/users/:id', async (req, res) => {
  try {
    const { username, email, role } = req.body;
    const userId = req.params.id;

    // Prevent admin from demoting themselves
    if (userId === req.user._id && role && role !== 'admin') {
      return res.status(400).json({ message: 'Cannot change your own admin role' });
    }

    // Validate role
    if (role && !['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Must be "user" or "admin"' });
    }

    const updateData = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (role) updateData.role = role;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: 'No update data provided' });
    }

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', userId)
      .select();

    if (error) {
      throw new Error(error.message);
    }

    if (!data || data.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User updated successfully',
      user: {
        id: data[0].id,
        username: data[0].username,
        email: data[0].email,
        role: data[0].role,
        createdAt: data[0].created_at
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const userId = req.params.id;

    // Prevent admin from deleting themselves
    if (userId === req.user._id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', userId);

    if (error) {
      throw new Error(error.message);
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get platform statistics
router.get('/stats/overview', async (req, res) => {
  try {
    // Get total users count
    const { count: totalUsers } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    // Get total favorites count
    const { count: totalFavorites } = await supabase
      .from('favorites')
      .select('*', { count: 'exact', head: true });

    // Get total forum posts count
    const { count: totalPosts } = await supabase
      .from('forum_posts')
      .select('*', { count: 'exact', head: true });

    // Get total comments count
    const { count: totalComments } = await supabase
      .from('comments')
      .select('*', { count: 'exact', head: true });

    // Get new users in last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { count: newUsers } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgo.toISOString());

    // Get admin count
    const { count: adminCount } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'admin');

    res.json({
      totalUsers: totalUsers || 0,
      totalFavorites: totalFavorites || 0,
      totalPosts: totalPosts || 0,
      totalComments: totalComments || 0,
      newUsersThisWeek: newUsers || 0,
      totalAdmins: adminCount || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user activity stats
router.get('/stats/activity', async (req, res) => {
  try {
    // Get recent users (last 10)
    const { data: recentUsers } = await supabase
      .from('users')
      .select('id, username, email, role, created_at')
      .order('created_at', { ascending: false })
      .limit(10);

    // Get most active users by favorites count
    const { data: topUsers } = await supabase
      .from('favorites')
      .select('user_id, users(username, email)')
      .limit(100);

    // Count favorites per user
    const userFavoriteCounts = {};
    if (topUsers) {
      topUsers.forEach(fav => {
        if (fav.user_id) {
          userFavoriteCounts[fav.user_id] = (userFavoriteCounts[fav.user_id] || 0) + 1;
        }
      });
    }

    // Sort and get top 5
    const topActiveUsers = Object.entries(userFavoriteCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([userId, count]) => ({
        userId,
        favoriteCount: count
      }));

    res.json({
      recentUsers: recentUsers || [],
      topActiveUsers
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new admin user
router.post('/users/create-admin', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin user
    const { data, error } = await supabase
      .from('users')
      .insert([{
        username,
        email,
        password: hashedPassword,
        role: 'admin'
      }])
      .select();

    if (error) {
      throw new Error(error.message);
    }

    res.status(201).json({
      message: 'Admin user created successfully',
      user: {
        id: data[0].id,
        username: data[0].username,
        email: data[0].email,
        role: data[0].role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
