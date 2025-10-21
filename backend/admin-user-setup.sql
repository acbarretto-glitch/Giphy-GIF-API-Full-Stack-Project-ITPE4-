-- =====================================================
-- ADMIN SYSTEM DATABASE SETUP
-- =====================================================
-- Run this entire script in Supabase SQL Editor
-- Execution time: ~5 seconds
-- =====================================================

-- Step 1: Add role column to users table (if not exists)
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'user';

-- Step 2: Create index for performance
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Step 3: Delete existing admin user if exists (to ensure fresh password)
DELETE FROM users WHERE email = 'admin@giphyloopify.com';

-- Step 4: Insert default admin user
-- Email: admin@giphyloopify.com
-- Password: Admin@2025 (freshly hashed with bcrypt, 10 rounds)
-- Note: Hash is generated fresh each time to avoid truncation issues
INSERT INTO users (username, email, password, role, created_at)
VALUES (
  'admin',
  'admin@giphyloopify.com',
  crypt('Admin@2025', gen_salt('bf', 10)),  -- PostgreSQL bcrypt function
  'admin',
  NOW()
);

-- Step 4: Verify setup
SELECT 
  id, 
  username, 
  email, 
  role, 
  created_at,
  CASE 
    WHEN role = 'admin' THEN '✅ Admin Access Granted'
    ELSE '❌ User Access Only'
  END as access_level
FROM users 
WHERE email = 'admin@giphyloopify.com';

-- =====================================================
-- SETUP COMPLETE!
-- =====================================================
-- 
-- DEFAULT ADMIN CREDENTIALS:
--   📧 Email:    admin@giphyloopify.com
--   🔑 Password: Admin@2025
--
-- NEXT STEPS:
--   1. Go to your app's login page
--   2. Click "Admin" toggle button
--   3. Login with credentials above
--   4. Change password immediately!
--
-- =====================================================
