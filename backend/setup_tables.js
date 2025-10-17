const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config();

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Function to create all tables
async function createTables() {
  try {
    console.log('Creating database tables...');
    
    // 1. Create Users table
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
      console.error('Error creating users table:', usersError);
    } else {
      console.log('Users table created successfully');
    }
    
    // 2. Create Forums table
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
      console.error('Error creating forums table:', forumsError);
    } else {
      console.log('Forums table created successfully');
    }
    
    // 3. Create Comments table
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
      console.error('Error creating comments table:', commentsError);
    } else {
      console.log('Comments table created successfully');
    }
    
    // 4. Create Likes table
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
      console.error('Error creating likes table:', likesError);
    } else {
      console.log('Likes table created successfully');
    }
    
    // 5. Create Messages table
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
      console.error('Error creating messages table:', messagesError);
    } else {
      console.log('Messages table created successfully');
    }
    
    // 6. Create Favorites table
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
      console.error('Error creating favorites table:', favoritesError);
    } else {
      console.log('Favorites table created successfully');
    }
    
    // 7. Create Gif Interactions table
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
      console.error('Error creating gif_interactions table:', interactionsError);
    } else {
      console.log('Gif Interactions table created successfully');
    }
    
    // 8. Create Notifications table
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
      console.error('Error creating notifications table:', notificationsError);
    } else {
      console.log('Notifications table created successfully');
    }
    
    // Create indexes
    console.log('Creating indexes...');
    
    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_forums_user_id ON forums(user_id);',
      'CREATE INDEX IF NOT EXISTS idx_forums_created_at ON forums(created_at);',
      'CREATE INDEX IF NOT EXISTS idx_comments_forum_id ON comments(forum_id);',
      'CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);',
      'CREATE INDEX IF NOT EXISTS idx_likes_forum_id ON likes(forum_id);',
      'CREATE INDEX IF NOT EXISTS idx_likes_user_id ON likes(user_id);',
      'CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);',
      'CREATE INDEX IF NOT EXISTS idx_messages_receiver_id ON messages(receiver_id);',
      'CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);',
      'CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);',
      'CREATE INDEX IF NOT EXISTS idx_favorites_gif_id ON favorites(gif_id);',
      'CREATE INDEX IF NOT EXISTS idx_gif_interactions_user_id ON gif_interactions(user_id);',
      'CREATE INDEX IF NOT EXISTS idx_gif_interactions_gif_id ON gif_interactions(gif_id);',
      'CREATE INDEX IF NOT EXISTS idx_gif_interactions_action ON gif_interactions(action);',
      'CREATE INDEX IF NOT EXISTS idx_gif_interactions_created_at ON gif_interactions(created_at);',
      'CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);',
      'CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);',
      'CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);'
    ];
    
    for (const index of indexes) {
      const { error } = await supabase.rpc('exec_sql', { sql: index });
      if (error) {
        console.error('Error creating index:', error);
      }
    }
    
    console.log('All indexes created successfully');
    console.log('Database setup completed!');
    
  } catch (error) {
    console.error('Error setting up database:', error);
  }
}

// Run the setup
createTables();