const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const authMiddleware = require('../middleware/auth');

// Get all notifications for the authenticated user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const notifications = await Notification.getUserNotifications(req.user._id, limit);
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get unread notifications count for the authenticated user
router.get('/unread/count', authMiddleware, async (req, res) => {
  try {
    const unreadNotifications = await Notification.getUnreadNotifications(req.user._id);
    res.json({ count: unreadNotifications.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Mark notifications as read
router.put('/read', authMiddleware, async (req, res) => {
  try {
    const { notificationIds } = req.body;
    
    if (!notificationIds || !Array.isArray(notificationIds)) {
      return res.status(400).json({ message: 'Notification IDs array is required' });
    }

    const result = await Notification.markAsRead(notificationIds);
    res.json({ message: `${result.updatedCount} notifications marked as read` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Mark all notifications as read
router.put('/read/all', authMiddleware, async (req, res) => {
  try {
    const result = await Notification.markAllAsRead(req.user._id);
    res.json({ message: `${result.updatedCount} notifications marked as read` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a notification
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    // Check if the notification belongs to the user
    const notification = notifications.find(n => n._id === req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    
    if (notification.userId !== req.user._id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const deletedNotification = await Notification.deleteById(req.params.id);
    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete all notifications for the user
router.delete('/', authMiddleware, async (req, res) => {
  try {
    const result = await Notification.deleteAllForUser(req.user._id);
    res.json({ message: `${result.deletedCount} notifications deleted` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;