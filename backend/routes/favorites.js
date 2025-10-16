const express = require('express');
const router = express.Router();
const Favorite = require('../models/Favorite');
const authMiddleware = require('../middleware/auth');

// Get all favorites (protected route)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const favorites = await Favorite.find();
    res.json(favorites);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a specific favorite (protected route)
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const favorite = await Favorite.findOne({ gifId: req.params.id });
    if (!favorite) {
      return res.status(404).json({ message: 'Favorite not found' });
    }
    res.json(favorite);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new favorite (protected route)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { gifId, title, url, imageUrl } = req.body;
    
    // Check if favorite already exists
    const existingFavorite = await Favorite.findOne({ gifId });
    if (existingFavorite) {
      return res.status(400).json({ message: 'GIF already favorited' });
    }
    
    const favorite = new Favorite({
      gifId,
      title,
      url,
      imageUrl,
      user: req.user.id // Use the authenticated user's ID
    });
    
    const newFavorite = await favorite.save();
    res.status(201).json(newFavorite);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a favorite (protected route)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const favorite = await Favorite.findOne({ gifId: req.params.id });
    if (!favorite) {
      return res.status(404).json({ message: 'Favorite not found' });
    }
    
    await Favorite.deleteOne({ gifId: req.params.id });
    res.json({ message: 'Favorite deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;