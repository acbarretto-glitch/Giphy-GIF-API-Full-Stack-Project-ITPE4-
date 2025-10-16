const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5003; // Changed from 3005 to 5003

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Giphy Backend API' });
});

// Authentication routes
const authRouter = require('./routes/auth');
app.use('/api/auth', authRouter);

// Favorites route
const favoritesRouter = require('./routes/favorites');
app.use('/api/favorites', favoritesRouter);

// Forum routes
const forumRouter = require('./routes/forum');
app.use('/api/forum', forumRouter);

// Database connection
const db = require('./config/db');

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});