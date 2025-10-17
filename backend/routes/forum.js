const express = require('express');
const router = express.Router();
const Forum = require('../models/Forum');
const Comment = require('../models/Comment');
const authMiddleware = require('../middleware/auth');

// Get all forum posts
router.get('/', async (req, res) => {
  try {
    const forums = await Forum.find();
    
    // Add like count to each post
    const forumsWithLikes = await Promise.all(forums.map(async (forum) => {
      const likeCount = await Forum.getLikeCount(forum._id);
      return { ...forum, likeCount };
    }));
    
    res.json(forumsWithLikes);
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
    
    // Add like count to the post
    const likeCount = await Forum.getLikeCount(forum._id);
    
    res.json({ ...forum, likeCount });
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
      userId: req.user._id
      // Don't include username here since it's fetched from the users table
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
      gifUrl,
      updatedAt: new Date()
    });
    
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

// Like a forum post (protected route)
router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    const forum = await Forum.findById(req.params.id);
    if (!forum) {
      return res.status(404).json({ message: 'Forum post not found' });
    }
    
    await Forum.likePost(req.params.id, req.user._id);
    
    // Get updated like count
    const likeCount = await Forum.getLikeCount(req.params.id);
    
    res.json({ message: 'Post liked successfully', likeCount });
  } catch (error) {
    if (error.message === 'User already liked this post') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
});

// Unlike a forum post (protected route)
router.delete('/:id/like', authMiddleware, async (req, res) => {
  try {
    const forum = await Forum.findById(req.params.id);
    if (!forum) {
      return res.status(404).json({ message: 'Forum post not found' });
    }
    
    await Forum.unlikePost(req.params.id, req.user._id);
    
    // Get updated like count
    const likeCount = await Forum.getLikeCount(req.params.id);
    
    res.json({ message: 'Post unliked successfully', likeCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get likes for a forum post
router.get('/:id/likes', async (req, res) => {
  try {
    const forum = await Forum.findById(req.params.id);
    if (!forum) {
      return res.status(404).json({ message: 'Forum post not found' });
    }
    
    const likes = await Forum.getLikesForPost(req.params.id);
    res.json(likes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a comment to a forum post (protected route)
router.post('/:id/comments', authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;
    
    // Validate required fields
    if (!content) {
      return res.status(400).json({ message: 'Comment content is required' });
    }
    
    const forum = await Forum.findById(req.params.id);
    if (!forum) {
      return res.status(404).json({ message: 'Forum post not found' });
    }
    
    const comment = new Comment({
      forumId: req.params.id,
      userId: req.user._id,
      content
    });
    
    const newComment = await comment.save();
    res.status(201).json(newComment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get comments for a forum post
router.get('/:id/comments', async (req, res) => {
  try {
    const forum = await Forum.findById(req.params.id);
    if (!forum) {
      return res.status(404).json({ message: 'Forum post not found' });
    }
    
    const comments = await Comment.findByForumId(req.params.id);
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a comment (protected route - only owner can delete)
router.delete('/comments/:id', authMiddleware, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    // Check if user is the owner of the comment
    if (comment.userId !== req.user._id) {
      return res.status(403).json({ message: 'Access denied. You can only delete your own comments.' });
    }
    
    // Delete the comment
    await Comment.deleteById(req.params.id);
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;