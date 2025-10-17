// Notification model for user notifications
let notifications = [];
let nextId = 1;

class Notification {
  constructor(notificationData) {
    this._id = notificationData._id || (nextId++).toString();
    this.userId = notificationData.userId;
    this.type = notificationData.type; // 'message', 'like', 'comment', 'forum_reply'
    this.title = notificationData.title;
    this.message = notificationData.message;
    this.relatedId = notificationData.relatedId; // ID of related entity (message, post, etc.)
    this.read = notificationData.read || false;
    this.createdAt = notificationData.createdAt || new Date();
  }

  // Save notification to in-memory array
  async save() {
    notifications.push(this);
    return this;
  }

  // Static method to create a notification
  static async createNotification(notificationData) {
    const notification = new Notification(notificationData);
    return await notification.save();
  }

  // Static method to get unread notifications for a user
  static async getUnreadNotifications(userId) {
    return notifications
      .filter(n => n.userId === userId && !n.read)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // Static method to get all notifications for a user
  static async getUserNotifications(userId, limit = 20) {
    return notifications
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  }

  // Static method to mark notifications as read
  static async markAsRead(notificationIds) {
    let updatedCount = 0;
    notifications.forEach(n => {
      if (notificationIds.includes(n._id) && !n.read) {
        n.read = true;
        updatedCount++;
      }
    });
    return { updatedCount };
  }

  // Static method to mark all notifications as read for a user
  static async markAllAsRead(userId) {
    let updatedCount = 0;
    notifications.forEach(n => {
      if (n.userId === userId && !n.read) {
        n.read = true;
        updatedCount++;
      }
    });
    return { updatedCount };
  }

  // Static method to delete a notification
  static async deleteById(id) {
    const index = notifications.findIndex(n => n._id === id);
    if (index !== -1) {
      const deletedNotification = notifications[index];
      notifications.splice(index, 1);
      return deletedNotification;
    }
    return null;
  }

  // Static method to delete all notifications for a user
  static async deleteAllForUser(userId) {
    const userNotifications = notifications.filter(n => n.userId === userId);
    notifications = notifications.filter(n => n.userId !== userId);
    return { deletedCount: userNotifications.length };
  }
}

module.exports = Notification;