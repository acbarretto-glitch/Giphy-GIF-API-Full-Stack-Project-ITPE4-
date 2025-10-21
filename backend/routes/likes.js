const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const authMiddleware = require('../middleware/auth');

// Get all likes for a specific forum post
router.get('/forum/:forumId', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('likes')
      .select('*, users(username)')
      .eq('forum_id', req.params.forumId);

    if (error) throw new Error(error.message);

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get like count for a forum post
router.get('/forum/:forumId/count', async (req, res) => {
  try {
    const { count, error } = await supabase
      .from('likes')
      .select('*', { count: 'exact', head: true })
      .eq('forum_id', req.params.forumId);

    if (error) throw new Error(error.message);

    res.json({ count: count || 0 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Check if user has liked a post
router.get('/forum/:forumId/user', authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('likes')
      .select('*')
      .eq('forum_id', req.params.forumId)
      .eq('user_id', req.user._id)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new Error(error.message);
    }

    res.json({ liked: !!data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Toggle like on a forum post (protected route)
router.post('/forum/:forumId/toggle', authMiddleware, async (req, res) => {
  try {
    // Check if user already liked this post
    const { data: existingLike, error: checkError } = await supabase
      .from('likes')
      .select('*')
      .eq('forum_id', req.params.forumId)
      .eq('user_id', req.user._id)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      throw new Error(checkError.message);
    }

    if (existingLike) {
      // Unlike - remove the like
      const { error: deleteError } = await supabase
        .from('likes')
        .delete()
        .eq('id', existingLike.id);

      if (deleteError) throw new Error(deleteError.message);

      res.json({ message: 'Post unliked', liked: false });
    } else {
      // Like - add a new like
      const { data, error: insertError } = await supabase
        .from('likes')
        .insert([
          {
            forum_id: req.params.forumId,
            user_id: req.user._id
          }
        ])
        .select();

      if (insertError) throw new Error(insertError.message);

      res.status(201).json({ message: 'Post liked', liked: true, like: data[0] });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Like a forum post (protected route)
router.post('/forum/:forumId', authMiddleware, async (req, res) => {
  try {
    // Check if already liked
    const { data: existingLike, error: checkError } = await supabase
      .from('likes')
      .select('*')
      .eq('forum_id', req.params.forumId)
      .eq('user_id', req.user._id)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      throw new Error(checkError.message);
    }

    if (existingLike) {
      return res.status(400).json({ message: 'You already liked this post' });
    }

    const { data, error } = await supabase
      .from('likes')
      .insert([
        {
          forum_id: req.params.forumId,
          user_id: req.user._id
        }
      ])
      .select();

    if (error) throw new Error(error.message);

    res.status(201).json(data[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Unlike a forum post (protected route)
router.delete('/forum/:forumId', authMiddleware, async (req, res) => {
  try {
    const { error } = await supabase
      .from('likes')
      .delete()
      .eq('forum_id', req.params.forumId)
      .eq('user_id', req.user._id);

    if (error) throw new Error(error.message);

    res.json({ message: 'Like removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
