const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const xssProtection = require('./middleware/xssProtection');
const { generalLimiter, authLimiter, adminLimiter, strictAdminLimiter } = require('./middleware/rateLimiter');
const { accessLogger, errorLogger } = require('./middleware/logger');

// Load environment variables
dotenv.config();

const app = express();
const PORT = 5005; // Use port 5005 instead

// Middleware
app.use(cors());
app.use(helmet()); // Security headers
app.use(xssProtection); // XSS protection
app.use(accessLogger); // Access logging
app.use(express.json());
app.use(generalLimiter); // Apply general rate limiting to all routes

// Apply stricter rate limiting to auth routes
app.use('/api/auth', authLimiter);
app.use('/api/admin/auth', authLimiter);

// Test database connection on startup
const supabase = require('./config/supabase');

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

// Messages routes
const messagesRouter = require('./routes/messages');
app.use('/api/messages', messagesRouter);

// GIF interaction routes
const gifRouter = require('./routes/gif');
app.use('/api/gif', gifRouter);

// Notification routes
const notificationsRouter = require('./routes/notifications');
app.use('/api/notifications', notificationsRouter);

// Comments routes
const commentsRouter = require('./routes/comments');
app.use('/api/comments', commentsRouter);

// Likes routes
const likesRouter = require('./routes/likes');
app.use('/api/likes', likesRouter);

// Reports routes (user-facing)
const reportsRouter = require('./routes/reports');
app.use('/api/reports', reportsRouter);

// Admin routes
const adminAuthRouter = require('./routes/admin/auth');
app.use('/api/admin/auth', authLimiter, adminAuthRouter);

const adminUsersRouter = require('./routes/admin/users');
app.use('/api/admin', adminLimiter, adminUsersRouter);

const adminReportsRouter = require('./routes/admin/reports');
app.use('/api/admin', adminLimiter, adminReportsRouter);

const adminDashboardRouter = require('./routes/admin/dashboard');
app.use('/api/admin', adminLimiter, adminDashboardRouter);

// Test database connection
app.get('/test-db', async (req, res) => {
  try {
    // Try to get table information
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (error) {
      if (error.message.includes('relation "users" does not exist') || 
          error.message.includes('schema cache')) {
        return res.status(404).json({ 
          message: 'Database tables not found', 
          error: 'Please create the database tables using the SQL commands in CREATE_TABLES_SQL.md',
          setup_instructions: 'See SETUP_INSTRUCTIONS.md for detailed steps'
        });
      }
      console.log('Database connection test failed:', error);
      return res.status(500).json({ message: 'Database connection failed', error: error.message });
    }
    
    res.json({ message: 'Database connection successful', data });
  } catch (error) {
    console.log('Database connection test error:', error);
    res.status(500).json({ message: 'Database connection error', error: error.message });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    port: PORT
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Database test: http://localhost:${PORT}/test-db`);
});

// Error logging middleware (should be last)
app.use(errorLogger);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});