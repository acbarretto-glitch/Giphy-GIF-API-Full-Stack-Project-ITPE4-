const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config();

// Supabase configuration from your .env file
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

console.log('Using Supabase URL:', supabaseUrl);

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Function to create all tables
async function createAllTables() {
  try {
    console.log('Creating database tables...');
    
    // 1. Create Users table
    console.log('Creating users table...');
    const { error: usersError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS users (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          username VARCHAR(255) UNIQUE NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    });
    
    if (usersError) {
      console.log('Note: Direct SQL execution may not be available. You may need to create tables through the Supabase dashboard.');
      console.log('SQL for users table:');
      console.log(`
        CREATE TABLE users (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          username VARCHAR(255) UNIQUE NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `);
    } else {
      console.log('Users table created successfully');
    }
    
    // 2. Create Forums table
    console.log('Creating forums table...');
    const { error: forumsError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS forums (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          title VARCHAR(255) NOT NULL,
          content TEXT NOT NULL,
          gif_url VARCHAR(2048),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    });
    
    if (forumsError) {
      console.log('SQL for forums table:');
      console.log(`
        CREATE TABLE forums (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          title VARCHAR(255) NOT NULL,
          content TEXT NOT NULL,
          gif_url VARCHAR(2048),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `);
    } else {
      console.log('Forums table created successfully');
    }
    
    // 3. Create Comments table
    console.log('Creating comments table...');
    const { error: commentsError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS comments (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          forum_id UUID REFERENCES forums(id) ON DELETE CASCADE,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          content TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    });
    
    if (commentsError) {
      console.log('SQL for comments table:');
      console.log(`
        CREATE TABLE comments (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          forum_id UUID REFERENCES forums(id) ON DELETE CASCADE,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          content TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `);
    } else {
      console.log('Comments table created successfully');
    }
    
    // 4. Create Likes table
    console.log('Creating likes table...');
    const { error: likesError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS likes (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          forum_id UUID REFERENCES forums(id) ON DELETE CASCADE,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(forum_id, user_id)
        );
      `
    });
    
    if (likesError) {
      console.log('SQL for likes table:');
      console.log(`
        CREATE TABLE likes (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          forum_id UUID REFERENCES forums(id) ON DELETE CASCADE,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(forum_id, user_id)
        );
      `);
    } else {
      console.log('Likes table created successfully');
    }
    
    // 5. Create Messages table
    console.log('Creating messages table...');
    const { error: messagesError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS messages (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
          receiver_id UUID REFERENCES users(id) ON DELETE CASCADE,
          content TEXT,
          gif_url VARCHAR(2048),
          read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    });
    
    if (messagesError) {
      console.log('SQL for messages table:');
      console.log(`
        CREATE TABLE messages (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
          receiver_id UUID REFERENCES users(id) ON DELETE CASCADE,
          content TEXT,
          gif_url VARCHAR(2048),
          read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `);
    } else {
      console.log('Messages table created successfully');
    }
    
    // 6. Create Favorites table
    console.log('Creating favorites table...');
    const { error: favoritesError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS favorites (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          gif_id VARCHAR(255) NOT NULL,
          title VARCHAR(255),
          url VARCHAR(2048),
          image_url VARCHAR(2048),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(user_id, gif_id)
        );
      `
    });
    
    if (favoritesError) {
      console.log('SQL for favorites table:');
      console.log(`
        CREATE TABLE favorites (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          gif_id VARCHAR(255) NOT NULL,
          title VARCHAR(255),
          url VARCHAR(2048),
          image_url VARCHAR(2048),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(user_id, gif_id)
        );
      `);
    } else {
      console.log('Favorites table created successfully');
    }
    
    // 7. Create Gif Interactions table
    console.log('Creating gif_interactions table...');
    const { error: interactionsError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS gif_interactions (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          gif_id VARCHAR(255),
          action VARCHAR(50) NOT NULL,
          search_term VARCHAR(255),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    });
    
    if (interactionsError) {
      console.log('SQL for gif_interactions table:');
      console.log(`
        CREATE TABLE gif_interactions (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          gif_id VARCHAR(255),
          action VARCHAR(50) NOT NULL,
          search_term VARCHAR(255),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `);
    } else {
      console.log('Gif Interactions table created successfully');
    }
    
    // 8. Create Notifications table
    console.log('Creating notifications table...');
    const { error: notificationsError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS notifications (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          type VARCHAR(50) NOT NULL,
          title VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          related_id VARCHAR(255),
          read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    });
    
    if (notificationsError) {
      console.log('SQL for notifications table:');
      console.log(`
        CREATE TABLE notifications (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES users(id) ON DELETE CASCADE,
          type VARCHAR(50) NOT NULL,
          title VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          related_id VARCHAR(255),
          read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `);
    } else {
      console.log('Notifications table created successfully');
    }
    
    // Create indexes
    console.log('Creating indexes...');
    console.log('Note: Indexes should be created through the Supabase dashboard SQL editor');
    console.log('SQL for indexes:');
    console.log(`
      -- Indexes for better query performance
      CREATE INDEX IF NOT EXISTS idx_forums_user_id ON forums(user_id);
      CREATE INDEX IF NOT EXISTS idx_forums_created_at ON forums(created_at);
      CREATE INDEX IF NOT EXISTS idx_comments_forum_id ON comments(forum_id);
      CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
      CREATE INDEX IF NOT EXISTS idx_likes_forum_id ON likes(forum_id);
      CREATE INDEX IF NOT EXISTS idx_likes_user_id ON likes(user_id);
      CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
      CREATE INDEX IF NOT EXISTS idx_messages_receiver_id ON messages(receiver_id);
      CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);
      CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
      CREATE INDEX IF NOT EXISTS idx_favorites_gif_id ON favorites(gif_id);
      CREATE INDEX IF NOT EXISTS idx_gif_interactions_user_id ON gif_interactions(user_id);
      CREATE INDEX IF NOT EXISTS idx_gif_interactions_gif_id ON gif_interactions(gif_id);
      CREATE INDEX IF NOT EXISTS idx_gif_interactions_action ON gif_interactions(action);
      CREATE INDEX IF NOT EXISTS idx_gif_interactions_created_at ON gif_interactions(created_at);
      CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
      CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);
    `);
    
    console.log('\n=== SETUP COMPLETE ===');
    console.log('If the tables were not automatically created, please use the SQL commands above');
    console.log('to create the tables through the Supabase dashboard SQL editor.');
    
  } catch (error) {
    console.error('Error creating tables:', error);
  }
}

// Run the function
createAllTables();