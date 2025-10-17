# Database Schema

This document describes the database tables that would be used to store the application data in a real database system like Supabase.

## 1. Users Table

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

## 2. Forums Table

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

## 3. Comments Table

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

## 4. Likes Table

```sql
CREATE TABLE likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  forum_id UUID REFERENCES forums(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(forum_id, user_id) -- Prevent duplicate likes
);
```

## 5. Messages Table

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

## 6. Favorites Table

```sql
CREATE TABLE favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  gif_id VARCHAR(255) NOT NULL,
  title VARCHAR(255),
  url VARCHAR(2048),
  image_url VARCHAR(2048),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, gif_id) -- Prevent duplicate favorites
);
```

## 7. Gif Interactions Table

```sql
CREATE TABLE gif_interactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  gif_id VARCHAR(255),
  action VARCHAR(50) NOT NULL, -- 'view', 'search', 'favorite', 'download'
  search_term VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 8. Notifications Table

```sql
CREATE TABLE notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL, -- 'message', 'like', 'comment', 'forum_reply'
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  related_id VARCHAR(255), -- ID of related entity
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Indexes for Performance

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

## Relationships

1. **Users** ↔ **Forums**: One-to-Many (One user can create many forum posts)
2. **Users** ↔ **Comments**: One-to-Many (One user can create many comments)
3. **Forums** ↔ **Comments**: One-to-Many (One forum post can have many comments)
4. **Users** ↔ **Likes**: Many-to-Many (Users can like many posts, posts can be liked by many users)
5. **Users** ↔ **Messages**: Many-to-Many (Users can send and receive messages)
6. **Users** ↔ **Favorites**: One-to-Many (One user can have many favorites)
7. **Users** ↔ **Gif Interactions**: One-to-Many (One user can have many interactions)
8. **Users** ↔ **Notifications**: One-to-Many (One user can have many notifications)