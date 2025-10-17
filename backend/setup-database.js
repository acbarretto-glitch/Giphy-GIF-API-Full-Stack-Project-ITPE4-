const supabase = require('./config/supabase');

async function setupDatabase() {
  try {
    console.log('Setting up database tables...');
    
    // Create users table
    // Note: In Supabase, we typically use the SQL editor in the dashboard for this
    // But we can also use the Supabase client to insert data once tables exist
    
    // For now, let's just test if we can create a user
    console.log('Attempting to create a test user...');
    
    const { data, error } = await supabase
      .from('users')
      .insert([
        {
          username: 'testuser',
          email: 'test@example.com',
          password: 'password123', // In production, this should be hashed
          created_at: new Date()
        }
      ])
      .select();

    if (error) {
      console.log('Error creating test user:', error.message);
      console.log('You need to create the users table first using Supabase SQL editor.');
      console.log('\nRun this SQL in your Supabase SQL editor:');
      console.log(`
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- Create favorites table
CREATE TABLE IF NOT EXISTS favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  gif_id VARCHAR(255) NOT NULL,
  title VARCHAR(255),
  url VARCHAR(255),
  image_url VARCHAR(255),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for favorites
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_gif_id ON favorites(gif_id);
      `);
      return;
    }

    console.log('Test user created successfully:', data);
  } catch (error) {
    console.error('Setup failed:', error.message);
  }
}

setupDatabase();