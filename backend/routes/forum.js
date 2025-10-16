const express = require('express');
const router = express.Router();
const Forum = require('../models/Forum');
const authMiddleware = require('../middleware/auth');

// Get all forum posts
router.get('/', async (req, res) => {
  try {
    const forums = await Forum.find();
    res.json(forums);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a specific forum post by ID
router.get('/:id', async (req, res) => {
  try {
    const forum = await Forum.findById(req.params.id);
    if (!forum) {
      return res.status(404).json({ message: 'Forum post not found' });
    }
    res.json(forum);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new forum post (protected route)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, content, gifUrl } = req.body;
    
    // Validate required fields
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }
    
    const forum = new Forum({
      title,
      content,
      gifUrl,
      userId: req.user._id,
      username: req.user.username
    });
    
    const newForum = await forum.save();
    res.status(201).json(newForum);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update a forum post (protected route - only owner can update)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, content, gifUrl } = req.body;
    
    const forum = await Forum.findById(req.params.id);
    if (!forum) {
      return res.status(404).json({ message: 'Forum post not found' });
    }
    
    // Check if user is the owner of the post
    if (forum.userId !== req.user._id) {
      return res.status(403).json({ message: 'Access denied. You can only update your own posts.' });
    }
    
    // Update the post
    const updatedForum = await Forum.findByIdAndUpdate(req.params.id, {
      title,
      content,
      gifUrl
    }, { new: true });
    
    res.json(updatedForum);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a forum post (protected route - only owner can delete)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const forum = await Forum.findById(req.params.id);
    if (!forum) {
      return res.status(404).json({ message: 'Forum post not found' });
    }
    
    // Check if user is the owner of the post
    if (forum.userId !== req.user._id) {
      return res.status(403).json({ message: 'Access denied. You can only delete your own posts.' });
    }
    
    // Delete the post
    await Forum.findByIdAndDelete(req.params.id);
    res.json({ message: 'Forum post deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;