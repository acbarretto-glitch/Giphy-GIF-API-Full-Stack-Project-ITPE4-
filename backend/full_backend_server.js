const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from the correct path
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = 5005; // Force port 5005

// Middleware
app.use(cors());
app.use(express.json());

// Import Supabase client
let supabase;
try {
  supabase = require('./config/supabase');
} catch (error) {
  console.log('Supabase configuration error:', error.message);
  console.log('Using direct configuration from environment variables');
  
  // Fallback: Create Supabase client directly
  const { createClient } = require('@supabase/supabase-js');
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  
  if (supabaseUrl && supabaseAnonKey) {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
    console.log('Direct Supabase client created successfully');
  } else {
    console.error('Supabase configuration is missing in environment variables');
    console.error('SUPABASE_URL:', supabaseUrl ? '✓ Set' : '✗ Missing');
    console.error('SUPABASE_ANON_KEY:', supabaseAnonKey ? '✓ Set' : '✗ Missing');
  }
}

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Giphy Backend API with Database Connection',
    version: '1.0.0',
    status: 'Running',
    port: PORT
  });
});

// Import and use all routes
const authRouter = require('./routes/auth');
app.use('/api/auth', authRouter);

const favoritesRouter = require('./routes/favorites');
app.use('/api/favorites', favoritesRouter);

const forumRouter = require('./routes/forum');
app.use('/api/forum', forumRouter);

const messagesRouter = require('./routes/messages');
app.use('/api/messages', messagesRouter);

const gifRouter = require('./routes/gif');
app.use('/api/gif', gifRouter);

const notificationsRouter = require('./routes/notifications');
app.use('/api/notifications', notificationsRouter);

// Test database connection
app.get('/test-db', async (req, res) => {
  try {
    if (!supabase) {
      return res.status(500).json({ 
        message: 'Supabase client not initialized',
        error: 'Database configuration missing'
      });
    }
    
    console.log('Testing database connection...');
    
    // Try to access the users table
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (error) {
      if (error.message.includes('relation "users" does not exist')) {
        return res.status(404).json({ 
          message: 'Database tables not found', 
          error: 'Please create tables using the SQL commands in CREATE_TABLES_INSTRUCTIONS.md'
        });
      } else {
        console.log('Database connection error:', error.message);
        return res.status(500).json({ 
          message: 'Database connection failed', 
          error: error.message 
        });
      }
    } else {
      res.json({ 
        message: 'Database connection successful', 
        data: data 
      });
    }
  } catch (error) {
    console.log('Database test failed:', error.message);
    res.status(500).json({ 
      message: 'Database test failed', 
      error: error.message 
    });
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

// Simple user creation endpoint for testing
app.post('/test-user', async (req, res) => {
  try {
    if (!supabase) {
      return res.status(500).json({ 
        message: 'Supabase client not initialized',
        error: 'Database configuration missing'
      });
    }
    
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, and password are required' });
    }
    
    const { data, error } = await supabase
      .from('users')
      .insert([
        {
          username: username,
          email: email,
          password: password, // In production, this should be hashed
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])
      .select();
    
    if (error) {
      return res.status(500).json({ 
        message: 'Failed to create test user', 
        error: error.message 
      });
    }
    
    res.status(201).json({ 
      message: 'Test user created successfully', 
      user: data[0] 
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Failed to create test user', 
      error: error.message 
    });
  }
});

// Simple user retrieval endpoint for testing
app.get('/test-users', async (req, res) => {
  try {
    if (!supabase) {
      return res.status(500).json({ 
        message: 'Supabase client not initialized',
        error: 'Database configuration missing'
      });
    }
    
    const { data, error } = await supabase
      .from('users')
      .select('*');
    
    if (error) {
      return res.status(500).json({ 
        message: 'Failed to retrieve users', 
        error: error.message 
      });
    }
    
    res.json({ 
      message: 'Users retrieved successfully', 
      users: data 
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Failed to retrieve users', 
      error: error.message 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Full backend server is running on port ${PORT}`);
  console.log(`✅ Health check: http://localhost:${PORT}/health`);
  console.log(`✅ Test database connection: http://localhost:${PORT}/test-db`);
  console.log(`✅ Test user creation: POST http://localhost:${PORT}/test-user`);
  console.log(`✅ Test user retrieval: GET http://localhost:${PORT}/test-users`);
  console.log(`✅ Auth routes available at: http://localhost:${PORT}/api/auth`);
  console.log(`✅ Forum routes available at: http://localhost:${PORT}/api/forum`);
  console.log(`✅ Messages routes available at: http://localhost:${PORT}/api/messages`);
});