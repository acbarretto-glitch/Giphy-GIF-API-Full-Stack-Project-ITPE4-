const { createClient } = require('@supabase/supabase-js');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Test database connection
async function testDatabaseConnection() {
  try {
    console.log('Testing database connection...');
    
    // Try to access the users table
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (error) {
      if (error.message.includes('relation "users" does not exist')) {
        console.log('❌ Database tables not found. Please create tables first.');
        console.log('Follow the instructions in CREATE_TABLES_INSTRUCTIONS.md');
        return false;
      } else {
        console.log('❌ Database connection error:', error.message);
        return false;
      }
    } else {
      console.log('✅ Database connection successful!');
      return true;
    }
  } catch (error) {
    console.log('❌ Database test failed:', error.message);
    return false;
  }
}

// Start the server if database connection works
async function startServer() {
  const dbConnected = await testDatabaseConnection();
  
  if (!dbConnected) {
    console.log('Cannot start server without database connection.');
    process.exit(1);
  }
  
  // Create Express app
  const app = express();
  const PORT = process.env.PORT || 5005;
  
  // Middleware
  app.use(cors());
  app.use(express.json());
  
  // Simple test route
  app.get('/', (req, res) => {
    res.json({ 
      message: 'Giphy Backend API with Database Connection',
      status: 'Running',
      database: 'Connected'
    });
  });
  
  // Test database route
  app.get('/test-db', async (req, res) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id')
        .limit(1);
      
      if (error) {
        res.status(500).json({ 
          message: 'Database query failed', 
          error: error.message 
        });
      } else {
        res.json({ 
          message: 'Database connection successful', 
          data: data 
        });
      }
    } catch (error) {
      res.status(500).json({ 
        message: 'Database test failed', 
        error: error.message 
      });
    }
  });
  
  // Start server
  app.listen(PORT, () => {
    console.log(`✅ Server is running on port ${PORT}`);
    console.log(`✅ Test the API at http://localhost:${PORT}`);
    console.log(`✅ Test database connection at http://localhost:${PORT}/test-db`);
  });
}

// Run the application
startServer();