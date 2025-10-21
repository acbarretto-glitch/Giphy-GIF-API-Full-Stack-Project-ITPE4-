const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const authMiddleware = require('../middleware/auth');

// Get all comments for a specific forum post
router.get('/forum/:forumId', async (req, res) => {
  try {
    const comments = await Comment.findByForumId(req.params.forumId);
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a specific comment by ID
router.get('/:id', async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    res.json(comment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new comment (protected route)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { forumId, content } = req.body;

    if (!forumId || !content) {
      return res.status(400).json({ message: 'Forum ID and content are required' });
    }

    const comment = new Comment({
      forum_id: forumId,
      user_id: req.user._id,
      content: content
    });

    const newComment = await comment.save();
    res.status(201).json(newComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update a comment (protected route)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check if user owns the comment
    if (comment.user_id !== req.user._id) {
      return res.status(403).json({ message: 'Not authorized to update this comment' });
    }

    const updatedComment = await Comment.update(req.params.id, { content });
    res.json(updatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a comment (protected route)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check if user owns the comment
    if (comment.user_id !== req.user._id) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    await Comment.delete(req.params.id);
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
