# How to Create Database Tables in Supabase

Since we can't directly create tables through code with your anon key, you'll need to manually create them through the Supabase dashboard.

## Steps to Create Tables:

1. **Access Supabase Dashboard:**
   - Go to https://app.supabase.com/
   - Sign in to your account
   - Select your project with URL: `https://rrftmhdveccnfibdoger.supabase.co`

2. **Navigate to SQL Editor:**
   - In the left sidebar, click on "SQL Editor"
   - Click "New query"

3. **Create Tables:**
   - Copy and paste the following SQL commands one by one:

### Users Table
```sql
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Forums Table
```sql
CREATE TABLE forums (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  gif_url VARCHAR(2048),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Comments Table
```sql
CREATE TABLE comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  forum_id UUID REFERENCES forums(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Likes Table
```sql
CREATE TABLE likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  forum_id UUID REFERENCES forums(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(forum_id, user_id)
);
```

### Messages Table
```sql
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT,
  gif_url VARCHAR(2048),
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Favorites Table
```sql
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
```

### Gif Interactions Table
```sql
CREATE TABLE gif_interactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  gif_id VARCHAR(255),
  action VARCHAR(50) NOT NULL,
  search_term VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Notifications Table
```sql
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
```

4. **Create Indexes (Optional but Recommended):**
```sql
-- Indexes for better query performance
CREATE INDEX idx_forums_user_id ON forums(user_id);
CREATE INDEX idx_forums_created_at ON forums(created_at);
CREATE INDEX idx_comments_forum_id ON comments(forum_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_likes_forum_id ON likes(forum_id);
CREATE INDEX idx_likes_user_id ON likes(user_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_receiver_id ON messages(receiver_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_favorites_gif_id ON favorites(gif_id);
CREATE INDEX idx_gif_interactions_user_id ON gif_interactions(user_id);
CREATE INDEX idx_gif_interactions_gif_id ON gif_interactions(gif_id);
CREATE INDEX idx_gif_interactions_action ON gif_interactions(action);
CREATE INDEX idx_gif_interactions_created_at ON gif_interactions(created_at);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);
```

5. **Run Each Command:**
   - Paste each SQL command into the editor
   - Click "Run" for each command
   - Make sure each command executes successfully before running the next

6. **Verify Tables:**
   - After creating all tables, go to "Table Editor" in the left sidebar
   - You should see all the tables you created

## After Creating Tables:

1. Restart your backend server
2. Test the connection by visiting http://localhost:5005/test-db
3. You should see a success message indicating the database connection is working

## Troubleshooting:

- If you get permission errors, make sure you're using the correct project
- If a table already exists, you'll get an error - that's fine, just continue with the next table
- Make sure to create the tables in the order listed above (users first, then others that reference it)