const express = require('express');
const router = express.Router();
const GifInteraction = require('../models/GifInteraction');
const authMiddleware = require('../middleware/auth');

// Record a GIF view
router.post('/views', authMiddleware, async (req, res) => {
  try {
    const { gifId } = req.body;
    
    if (!gifId) {
      return res.status(400).json({ message: 'GIF ID is required' });
    }
    
    await GifInteraction.recordView(req.user._id, gifId);
    res.json({ message: 'View recorded successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Record a GIF search
router.post('/searches', authMiddleware, async (req, res) => {
  try {
    const { searchTerm } = req.body;
    
    if (!searchTerm) {
      return res.status(400).json({ message: 'Search term is required' });
    }
    
    await GifInteraction.recordSearch(req.user._id, searchTerm);
    res.json({ message: 'Search recorded successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Record a GIF favorite
router.post('/favorites', authMiddleware, async (req, res) => {
  try {
    const { gifId } = req.body;
    
    if (!gifId) {
      return res.status(400).json({ message: 'GIF ID is required' });
    }
    
    await GifInteraction.recordFavorite(req.user._id, gifId);
    res.json({ message: 'Favorite recorded successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Record a GIF download
router.post('/downloads', authMiddleware, async (req, res) => {
  try {
    const { gifId } = req.body;
    
    if (!gifId) {
      return res.status(400).json({ message: 'GIF ID is required' });
    }
    
    await GifInteraction.recordDownload(req.user._id, gifId);
    res.json({ message: 'Download recorded successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user's search history
router.get('/history/search', authMiddleware, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const history = await GifInteraction.getSearchHistory(req.user._id, limit);
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get popular GIFs
router.get('/popular', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const popularGifs = await GifInteraction.getPopularGifs(limit);
    res.json(popularGifs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user's top GIFs
router.get('/top', authMiddleware, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const topGifs = await GifInteraction.getUserTopGifs(req.user._id, limit);
    res.json(topGifs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user's activity summary
router.get('/activity', authMiddleware, async (req, res) => {
  try {
    const summary = await GifInteraction.getUserActivitySummary(req.user._id);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;