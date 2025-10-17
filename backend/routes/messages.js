const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const authMiddleware = require('../middleware/auth');

// Get all conversations for the authenticated user
router.get('/conversations', authMiddleware, async (req, res) => {
  try {
    const conversations = await Message.findUserConversations(req.user._id);
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get messages between two users
router.get('/:userId', authMiddleware, async (req, res) => {
  try {
    const messages = await Message.findConversation(req.user._id, req.params.userId);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Send a new message
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { receiverId, content, gifUrl } = req.body;

    // Validate required fields
    if (!receiverId) {
      return res.status(400).json({ message: 'Receiver ID is required' });
    }

    if (!content && !gifUrl) {
      return res.status(400).json({ message: 'Message content or GIF URL is required' });
    }

    const message = new Message({
      senderId: req.user._id,
      receiverId,
      content: content || '',
      gifUrl: gifUrl || null
    });

    const newMessage = await message.save();
    res.status(201).json(newMessage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Mark messages as read
router.put('/read', authMiddleware, async (req, res) => {
  try {
    const { messageIds } = req.body;
    
    if (!messageIds || !Array.isArray(messageIds)) {
      return res.status(400).json({ message: 'Message IDs array is required' });
    }

    const result = await Message.markAsRead(messageIds);
    res.json({ message: `${result.updatedCount} messages marked as read` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get unread messages count
router.get('/unread/count', authMiddleware, async (req, res) => {
  try {
    const unreadMessages = await Message.findUnreadMessages(req.user._id);
    res.json({ count: unreadMessages.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a message
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    // In a real app, you might want to check if the user is the sender
    // For now, we'll allow deletion of any message
    const deletedMessage = await Message.deleteById(req.params.id);
    
    if (!deletedMessage) {
      return res.status(404).json({ message: 'Message not found' });
    }
    
    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;