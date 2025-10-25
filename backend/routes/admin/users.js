const express = require('express');
const router = express.Router();
const User = require('../../models/User');
const supabase = require('../../config/supabase');
const adminAuthMiddleware = require('../../middleware/adminAuth');
const { strictAdminLimiter } = require('../../middleware/rateLimiter');
const { validate, schemas } = require('../../middleware/validation');
const bcrypt = require('bcryptjs');
const Joi = require('joi');

// Apply admin authentication to all routes
router.use(adminAuthMiddleware);

// Get all users with pagination
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const search = (req.query.search || '').trim();
    const role = req.query.role;
    const status = req.query.status;
    const includeDeleted = req.query.includeDeleted === 'true';

    // Base query with new fields and total count
    let query = supabase
      .from('users')
      .select('id, username, email, role, status, deleted_at, last_login_at, created_at', { count: 'exact' });

    // Exclude soft-deleted by default unless explicitly included
    if (!includeDeleted) {
      query = query.is('deleted_at', null);
    }

    // Role filter
    if (role && ['user', 'admin'].includes(role)) {
      query = query.eq('role', role);
    }

    // Status filter
    if (status && ['active', 'suspended', 'banned'].includes(status)) {
      query = query.eq('status', status);
    }

    // Search filter (username or email)
    if (search) {
      query = query.or(`username.ilike.%${search}%,email.ilike.%${search}%`);
    }

    // Ordering & pagination
    query = query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      throw new Error(error.message);
    }

    const users = (data || []).map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      status: user.status,
      createdAt: user.created_at,
      lastLoginAt: user.last_login_at || null,
      deletedAt: user.deleted_at || null
    }));

    res.json({
      users,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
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
      .select('id, username, email, role, status, deleted_at, last_login_at, created_at')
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
      status: data.status,
      createdAt: data.created_at,
      lastLoginAt: data.last_login_at || null,
      deletedAt: data.deleted_at || null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user (change role, username, email)
router.put('/users/:id', 
  strictAdminLimiter, 
  validate({
    params: Joi.object({
      id: schemas.userId
    }),
    body: Joi.object({
      username: schemas.username.optional(),
      email: schemas.email.optional(),
      role: schemas.role.optional()
    }).min(1) // At least one field required
  }), 
  async (req, res) => {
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

// Soft delete user (set deleted_at)
router.delete('/users/:id', 
  strictAdminLimiter, 
  validate({
    params: Joi.object({
      id: schemas.userId
    })
  }), 
  async (req, res) => {
  try {
    const userId = req.params.id;

    // Prevent admin from deleting themselves
    if (userId === req.user._id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    // Prevent deleting last admin
    const { data: target, error: targetErr } = await supabase
      .from('users')
      .select('id, username, email, role, status, deleted_at')
      .eq('id', userId)
      .single();

    if (targetErr) {
      throw new Error(targetErr.message);
    }

    if (!target) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (target.deleted_at) {
      return res.status(400).json({ message: 'User is already deleted' });
    }

    if (target.role === 'admin') {
      const { count: adminCount, error: countErr } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'admin')
        .is('deleted_at', null);

      if (countErr) {
        throw new Error(countErr.message);
      }

      if ((adminCount || 0) <= 1) {
        return res.status(400).json({ message: 'Cannot delete the last admin' });
      }
    }

    // Soft delete: set deleted_at timestamp
    const { data: updated, error } = await supabase
      .from('users')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', userId)
      .select();

    if (error) {
      throw new Error(error.message);
    }

    // Write audit log
    try {
      await supabase
        .from('admin_audit_logs')
        .insert([{
          admin_id: req.user._id,
          action: 'DELETE_USER',
          target_type: 'user',
          target_id: userId,
          details: { username: target.username, email: target.email },
          ip: req.ip
        }]);
    } catch (auditErr) {
      console.warn('Audit log insert failed:', auditErr.message);
    }

    res.json({
      message: 'User soft-deleted successfully',
      user: {
        id: updated[0].id,
        username: updated[0].username,
        email: updated[0].email,
        deletedAt: updated[0].deleted_at
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Restore soft-deleted user
router.post('/users/:id/restore', async (req, res) => {
  try {
    const userId = req.params.id;

    // Fetch user
    const { data: target, error: targetErr } = await supabase
      .from('users')
      .select('id, username, email, role, status, deleted_at')
      .eq('id', userId)
      .single();

    if (targetErr) {
      throw new Error(targetErr.message);
    }

    if (!target) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!target.deleted_at) {
      return res.status(400).json({ message: 'User is not deleted' });
    }

    // Restore: clear deleted_at timestamp
    const { data: updated, error } = await supabase
      .from('users')
      .update({ deleted_at: null })
      .eq('id', userId)
      .select();

    if (error) {
      throw new Error(error.message);
    }

    // Write audit log
    try {
      await supabase
        .from('admin_audit_logs')
        .insert([{
          admin_id: req.user._id,
          action: 'RESTORE_USER',
          target_type: 'user',
          target_id: userId,
          details: { username: target.username, email: target.email },
          ip: req.ip
        }]);
    } catch (auditErr) {
      console.warn('Audit log insert failed:', auditErr.message);
    }

    res.json({
      message: 'User restored successfully',
      user: {
        id: updated[0].id,
        username: updated[0].username,
        email: updated[0].email,
        role: updated[0].role,
        status: updated[0].status,
        deletedAt: updated[0].deleted_at
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Permanently delete user (hard delete)
router.delete('/users/:id/permanent', async (req, res) => {
  try {
    const userId = req.params.id;

    // Prevent admin from permanently deleting themselves
    if (userId === req.user._id) {
      return res.status(400).json({ message: 'Cannot permanently delete your own account' });
    }

    // Fetch user (must be soft-deleted first)
    const { data: target, error: targetErr } = await supabase
      .from('users')
      .select('id, username, email, role, deleted_at')
      .eq('id', userId)
      .single();

    if (targetErr) {
      throw new Error(targetErr.message);
    }

    if (!target) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!target.deleted_at) {
      return res.status(400).json({ message: 'User must be soft-deleted first. Use DELETE /users/:id to soft-delete.' });
    }

    // Hard delete from database
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', userId);

    if (error) {
      throw new Error(error.message);
    }

    // Write audit log
    try {
      await supabase
        .from('admin_audit_logs')
        .insert([{
          admin_id: req.user._id,
          action: 'PERMANENT_DELETE_USER',
          target_type: 'user',
          target_id: userId,
          details: { username: target.username, email: target.email },
          ip: req.ip
        }]);
    } catch (auditErr) {
      console.warn('Audit log insert failed:', auditErr.message);
    }

    res.json({
      message: 'User permanently deleted',
      deletedUser: {
        id: target.id,
        username: target.username,
        email: target.email
      }
    });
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
      .from('forums')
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
        role: 'admin',
        status: 'active'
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
        role: data[0].role,
        status: data[0].status
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ... existing code ...

// Change user role with safeguards
router.patch('/users/:id/role', async (req, res) => {
  try {
    const userId = req.params.id;
    const { role } = req.body;

    // Validate input role
    if (!role || !['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Must be "user" or "admin"' });
    }

    // Fetch target user
    const { data: target, error: targetErr } = await supabase
      .from('users')
      .select('id, username, email, role, status, created_at')
      .eq('id', userId)
      .single();

    if (targetErr) {
      throw new Error(targetErr.message);
    }

    if (!target) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent self-demotion if last admin
    if (req.user._id === userId && role !== 'admin') {
      const { count: adminCount, error: countErr } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'admin');

      if (countErr) {
        throw new Error(countErr.message);
      }

      if ((adminCount || 0) <= 1) {
        return res.status(400).json({ message: 'Cannot demote yourself; you are the last admin' });
      }
    }

    // Prevent removing last admin when demoting another admin
    if (target.role === 'admin' && role !== 'admin') {
      const { count: adminCount2, error: countErr2 } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'admin');

      if (countErr2) {
        throw new Error(countErr2.message);
      }

      if ((adminCount2 || 0) <= 1) {
        return res.status(400).json({ message: 'Cannot demote this admin; it would leave the system without any admins' });
      }
    }

    // Apply role change
    const { data: updated, error: updateErr } = await supabase
      .from('users')
      .update({ role })
      .eq('id', userId)
      .select();

    if (updateErr) {
      throw new Error(updateErr.message);
    }

    const updatedUser = updated && updated[0];

    // Write audit log
    try {
      await supabase
        .from('admin_audit_logs')
        .insert([
          {
            admin_id: req.user._id,
            action: 'ROLE_CHANGE',
            target_type: 'user',
            target_id: userId,
            details: { fromRole: target.role, toRole: role },
            ip: req.ip
          }
        ]);
    } catch (auditErr) {
      console.warn('Audit log insert failed:', auditErr.message);
    }

    return res.json({
      message: 'Role updated successfully',
      user: {
        id: updatedUser.id,
        username: updatedUser.username,
        email: updatedUser.email,
        role: updatedUser.role,
        status: updatedUser.status,
        createdAt: updatedUser.created_at
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Change user status (active | suspended | banned)
router.patch('/users/:id/status', async (req, res) => {
  try {
    const userId = req.params.id;
    const { status } = req.body;

    if (!status || !['active', 'suspended', 'banned'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be "active", "suspended", or "banned"' });
    }

    // Fetch target user
    const { data: target, error: targetErr } = await supabase
      .from('users')
      .select('id, username, email, role, status, created_at')
      .eq('id', userId)
      .single();

    if (targetErr) {
      throw new Error(targetErr.message);
    }

    if (!target) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Apply status change
    const { data: updated, error: updateErr } = await supabase
      .from('users')
      .update({ status })
      .eq('id', userId)
      .select();

    if (updateErr) {
      throw new Error(updateErr.message);
    }

    const updatedUser = updated && updated[0];

    // Write audit log
    try {
      await supabase
        .from('admin_audit_logs')
        .insert([
          {
            admin_id: req.user._id,
            action: 'STATUS_CHANGE',
            target_type: 'user',
            target_id: userId,
            details: { fromStatus: target.status, toStatus: status },
            ip: req.ip
          }
        ]);
    } catch (auditErr) {
      console.warn('Audit log insert failed:', auditErr.message);
    }

    return res.json({
      message: 'Status updated successfully',
      user: {
        id: updatedUser.id,
        username: updatedUser.username,
        email: updatedUser.email,
        role: updatedUser.role,
        status: updatedUser.status,
        createdAt: updatedUser.created_at
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get admin audit logs with filters and pagination
router.get('/audit-logs', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;
    const action = req.query.action; // Filter by action type
    const adminId = req.query.adminId; // Filter by admin who performed action
    const targetType = req.query.targetType; // Filter by target type (user, post, comment)
    const targetId = req.query.targetId; // Filter by specific target ID
    const startDate = req.query.startDate; // Filter by date range start
    const endDate = req.query.endDate; // Filter by date range end

    // Base query with count
    let query = supabase
      .from('admin_audit_logs')
      .select('*, admin:admin_id(id, username, email)', { count: 'exact' });

    // Apply filters
    if (action) {
      query = query.eq('action', action);
    }

    if (adminId) {
      query = query.eq('admin_id', adminId);
    }

    if (targetType) {
      query = query.eq('target_type', targetType);
    }

    if (targetId) {
      query = query.eq('target_id', targetId);
    }

    if (startDate) {
      query = query.gte('created_at', startDate);
    }

    if (endDate) {
      query = query.lte('created_at', endDate);
    }

    // Order by most recent first and paginate
    query = query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      throw new Error(error.message);
    }

    const logs = (data || []).map(log => ({
      id: log.id,
      adminId: log.admin_id,
      adminUsername: log.admin?.username || 'Unknown',
      adminEmail: log.admin?.email || 'Unknown',
      action: log.action,
      targetType: log.target_type,
      targetId: log.target_id,
      details: log.details,
      ip: log.ip,
      createdAt: log.created_at
    }));

    res.json({
      logs,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single audit log by ID
router.get('/audit-logs/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('admin_audit_logs')
      .select('*, admin:admin_id(id, username, email)')
      .eq('id', req.params.id)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      return res.status(404).json({ message: 'Audit log not found' });
    }

    res.json({
      id: data.id,
      adminId: data.admin_id,
      adminUsername: data.admin?.username || 'Unknown',
      adminEmail: data.admin?.email || 'Unknown',
      action: data.action,
      targetType: data.target_type,
      targetId: data.target_id,
      details: data.details,
      ip: data.ip,
      createdAt: data.created_at
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get audit log statistics
router.get('/audit-logs/stats/summary', async (req, res) => {
  try {
    // Total audit logs count
    const { count: totalLogs } = await supabase
      .from('admin_audit_logs')
      .select('*', { count: 'exact', head: true });

    // Count by action type
    const { data: actionCounts } = await supabase
      .from('admin_audit_logs')
      .select('action');

    const actionStats = {};
    if (actionCounts) {
      actionCounts.forEach(log => {
        actionStats[log.action] = (actionStats[log.action] || 0) + 1;
      });
    }

    // Recent 24 hours activity
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    const { count: last24Hours } = await supabase
      .from('admin_audit_logs')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', oneDayAgo.toISOString());

    // Most active admins (top 5)
    const { data: adminActivity } = await supabase
      .from('admin_audit_logs')
      .select('admin_id, admin:admin_id(username)');

    const adminCounts = {};
    if (adminActivity) {
      adminActivity.forEach(log => {
        if (log.admin_id) {
          const key = log.admin_id;
          adminCounts[key] = adminCounts[key] || { count: 0, username: log.admin?.username || 'Unknown' };
          adminCounts[key].count++;
        }
      });
    }

    const topAdmins = Object.entries(adminCounts)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 5)
      .map(([adminId, data]) => ({
        adminId,
        username: data.username,
        actionCount: data.count
      }));

    res.json({
      totalLogs: totalLogs || 0,
      last24Hours: last24Hours || 0,
      actionStats,
      topAdmins
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bulk operations for users

// Bulk update user roles
router.patch('/users/bulk/role', strictAdminLimiter, async (req, res) => {
  try {
    const { userIds, role } = req.body;

    // Validate input
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: 'User IDs array is required and cannot be empty' });
    }

    if (!role || !['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Must be "user" or "admin"' });
    }

    // Check if trying to demote self
    if (role !== 'admin' && userIds.includes(req.user._id)) {
      return res.status(400).json({ message: 'Cannot change your own admin role' });
    }

    // Prevent removing last admin when demoting admins
    if (role !== 'admin') {
      const adminIds = userIds.filter(id => id !== req.user._id);
      if (adminIds.length > 0) {
        // Get current admin count
        const { count: currentAdminCount, error: countErr } = await supabase
          .from('users')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'admin')
          .is('deleted_at', null);

        if (countErr) {
          throw new Error(countErr.message);
        }

        // If we're trying to demote all current admins, prevent it
        if (currentAdminCount <= adminIds.length) {
          return res.status(400).json({ 
            message: 'Cannot demote these admins; it would leave the system without any admins' 
          });
        }
      }
    }

    // Update roles for all users
    const { data: updatedUsers, error: updateErr } = await supabase
      .from('users')
      .update({ role })
      .in('id', userIds)
      .select('id, username, email, role');

    if (updateErr) {
      throw new Error(updateErr.message);
    }

    // Write audit logs for each user
    try {
      const auditLogs = userIds.map(userId => ({
        admin_id: req.user._id,
        action: 'BULK_ROLE_CHANGE',
        target_type: 'user',
        target_id: userId,
        details: { toRole: role },
        ip: req.ip
      }));
      
      await supabase
        .from('admin_audit_logs')
        .insert(auditLogs);
    } catch (auditErr) {
      console.warn('Bulk audit log insert failed:', auditErr.message);
    }

    res.json({
      message: `Successfully updated roles for ${updatedUsers.length} users`,
      users: updatedUsers.map(user => ({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bulk update user statuses
router.patch('/users/bulk/status', strictAdminLimiter, async (req, res) => {
  try {
    const { userIds, status } = req.body;

    // Validate input
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: 'User IDs array is required and cannot be empty' });
    }

    if (!status || !['active', 'suspended', 'banned'].includes(status)) {
      return res.status(400).json({ 
        message: 'Invalid status. Must be "active", "suspended", or "banned"' 
      });
    }

    // Update statuses for all users
    const { data: updatedUsers, error: updateErr } = await supabase
      .from('users')
      .update({ status })
      .in('id', userIds)
      .select('id, username, email, status');

    if (updateErr) {
      throw new Error(updateErr.message);
    }

    // Write audit logs for each user
    try {
      const auditLogs = userIds.map(userId => ({
        admin_id: req.user._id,
        action: 'BULK_STATUS_CHANGE',
        target_type: 'user',
        target_id: userId,
        details: { toStatus: status },
        ip: req.ip
      }));
      
      await supabase
        .from('admin_audit_logs')
        .insert(auditLogs);
    } catch (auditErr) {
      console.warn('Bulk audit log insert failed:', auditErr.message);
    }

    res.json({
      message: `Successfully updated status to ${status} for ${updatedUsers.length} users`,
      users: updatedUsers.map(user => ({
        id: user.id,
        username: user.username,
        email: user.email,
        status: user.status
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bulk soft delete users
router.delete('/users/bulk', strictAdminLimiter, async (req, res) => {
  try {
    const { userIds } = req.body;

    // Validate input
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: 'User IDs array is required and cannot be empty' });
    }

    // Prevent deleting self
    if (userIds.includes(req.user._id)) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    // Check if trying to delete last admin
    const { data: adminsToCheck, error: checkErr } = await supabase
      .from('users')
      .select('id')
      .eq('role', 'admin')
      .is('deleted_at', null);

    if (checkErr) {
      throw new Error(checkErr.message);
    }

    const adminIds = adminsToCheck.map(admin => admin.id);
    const adminsToDelete = userIds.filter(id => adminIds.includes(id));
    
    if (adminsToDelete.length > 0 && adminsToDelete.length >= adminIds.length) {
      return res.status(400).json({ 
        message: 'Cannot delete all admins; at least one admin must remain' 
      });
    }

    // Soft delete users (set deleted_at timestamp)
    const deletedAt = new Date().toISOString();
    const { data: updatedUsers, error: updateErr } = await supabase
      .from('users')
      .update({ deleted_at: deletedAt })
      .in('id', userIds)
      .select('id, username, email');

    if (updateErr) {
      throw new Error(updateErr.message);
    }

    // Write audit logs for each user
    try {
      const auditLogs = userIds.map(userId => ({
        admin_id: req.user._id,
        action: 'BULK_DELETE_USER',
        target_type: 'user',
        target_id: userId,
        details: { deletedAt },
        ip: req.ip
      }));
      
      await supabase
        .from('admin_audit_logs')
        .insert(auditLogs);
    } catch (auditErr) {
      console.warn('Bulk audit log insert failed:', auditErr.message);
    }

    res.json({
      message: `Successfully soft-deleted ${updatedUsers.length} users`,
      users: updatedUsers.map(user => ({
        id: user.id,
        username: user.username,
        email: user.email,
        deletedAt
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bulk restore users
router.post('/users/bulk/restore', strictAdminLimiter, async (req, res) => {
  try {
    const { userIds } = req.body;

    // Validate input
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: 'User IDs array is required and cannot be empty' });
    }

    // Restore users (clear deleted_at timestamp)
    const { data: updatedUsers, error: updateErr } = await supabase
      .from('users')
      .update({ deleted_at: null })
      .in('id', userIds)
      .select('id, username, email, role, status');

    if (updateErr) {
      throw new Error(updateErr.message);
    }

    // Write audit logs for each user
    try {
      const auditLogs = userIds.map(userId => ({
        admin_id: req.user._id,
        action: 'BULK_RESTORE_USER',
        target_type: 'user',
        target_id: userId,
        ip: req.ip
      }));
      
      await supabase
        .from('admin_audit_logs')
        .insert(auditLogs);
    } catch (auditErr) {
      console.warn('Bulk audit log insert failed:', auditErr.message);
    }

    res.json({
      message: `Successfully restored ${updatedUsers.length} users`,
      users: updatedUsers.map(user => ({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        status: user.status
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Advanced user search with complex filters
router.post('/users/search', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'desc',
      filters = {},
      includeDeleted = false
    } = req.body;

    const offset = (page - 1) * limit;
    
    // Build base query
    let query = supabase
      .from('users')
      .select('id, username, email, role, status, deleted_at, last_login_at, created_at, failed_login_count', { count: 'exact' });

    // Apply deleted filter
    if (!includeDeleted) {
      query = query.is('deleted_at', null);
    }

    // Apply filters
    if (filters.role && Array.isArray(filters.role)) {
      if (filters.role.length > 0) {
        query = query.in('role', filters.role);
      }
    }

    if (filters.status && Array.isArray(filters.status)) {
      if (filters.status.length > 0) {
        query = query.in('status', filters.status);
      }
    }

    if (filters.username) {
      query = query.ilike('username', `%${filters.username}%`);
    }

    if (filters.email) {
      query = query.ilike('email', `%${filters.email}%`);
    }

    // Date range filters
    if (filters.createdAfter) {
      query = query.gte('created_at', filters.createdAfter);
    }

    if (filters.createdBefore) {
      query = query.lte('created_at', filters.createdBefore);
    }

    if (filters.lastLoginAfter) {
      query = query.gte('last_login_at', filters.lastLoginAfter);
    }

    if (filters.lastLoginBefore) {
      query = query.lte('last_login_at', filters.lastLoginBefore);
    }

    // Failed login count filters
    if (filters.minFailedLogins !== undefined) {
      query = query.gte('failed_login_count', filters.minFailedLogins);
    }

    if (filters.maxFailedLogins !== undefined) {
      query = query.lte('failed_login_count', filters.maxFailedLogins);
    }

    // Apply sorting
    const ascending = sortOrder.toLowerCase() === 'asc';
    query = query.order(sortBy, { ascending });

    // Apply pagination
    query = query.range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      throw new Error(error.message);
    }

    const users = (data || []).map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      status: user.status,
      createdAt: user.created_at,
      lastLoginAt: user.last_login_at || null,
      deletedAt: user.deleted_at || null,
      failedLoginCount: user.failed_login_count || 0
    }));

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user activity summary
router.get('/users/:id/activity', async (req, res) => {
  try {
    const userId = req.params.id;

    // Get user basic info
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, username, email, created_at, last_login_at, failed_login_count')
      .eq('id', userId)
      .single();

    if (userError) {
      throw new Error(userError.message);
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's forum posts count
    const { count: postsCount } = await supabase
      .from('forums')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    // Get user's comments count
    const { count: commentsCount } = await supabase
      .from('comments')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    // Get user's favorites count
    const { count: favoritesCount } = await supabase
      .from('favorites')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    // Get user's likes count
    const { count: likesCount } = await supabase
      .from('likes')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    // Get user's messages count
    const { count: messagesCount } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);

    // Get recent forum posts (last 5)
    const { data: recentPosts } = await supabase
      .from('forums')
      .select('id, title, content, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(5);

    // Get recent comments (last 5)
    const { data: recentComments } = await supabase
      .from('comments')
      .select('id, content, created_at, forum_id')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(5);

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.created_at,
        lastLoginAt: user.last_login_at || null,
        failedLoginCount: user.failed_login_count || 0
      },
      activity: {
        posts: postsCount || 0,
        comments: commentsCount || 0,
        favorites: favoritesCount || 0,
        likes: likesCount || 0,
        messages: messagesCount || 0
      },
      recentActivity: {
        posts: recentPosts || [],
        comments: recentComments || []
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Export users data (CSV format endpoint)
router.get('/users/export', async (req, res) => {
  try {
    const {
      format = 'json',
      filters = {},
      includeDeleted = false
    } = req.query;

    // Build query
    let query = supabase
      .from('users')
      .select('id, username, email, role, status, created_at, last_login_at, deleted_at, failed_login_count');

    // Apply filters
    if (!includeDeleted) {
      query = query.is('deleted_at', null);
    }

    if (filters.role) {
      query = query.eq('role', filters.role);
    }

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.createdAfter) {
      query = query.gte('created_at', filters.createdAfter);
    }

    if (filters.createdBefore) {
      query = query.lte('created_at', filters.createdBefore);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(error.message);
    }

    // Format data
    const users = (data || []).map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      status: user.status,
      createdAt: user.created_at,
      lastLoginAt: user.last_login_at || null,
      deletedAt: user.deleted_at || null,
      failedLoginCount: user.failed_login_count || 0
    }));

    if (format === 'csv') {
      // Generate CSV
      const headers = ['ID,Username,Email,Role,Status,Created At,Last Login,Deleted At,Failed Logins'];
      const rows = users.map(user => 
        `"${user.id}","${user.username}","${user.email}","${user.role}","${user.status}","${user.createdAt}","${user.lastLoginAt || ''}","${user.deletedAt || ''}",${user.failedLoginCount}`
      );
      const csv = [...headers, ...rows].join('\n');
      
      res.header('Content-Type', 'text/csv');
      res.header('Content-Disposition', 'attachment; filename="users-export.csv"');
      return res.send(csv);
    }

    // Default JSON format
    res.json({
      users,
      exportInfo: {
        total: users.length,
        exportedAt: new Date().toISOString(),
        format: 'json'
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
