-- Admin Role System Database Migration
-- This script adds admin role support to the existing users table

-- Add role column to users table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'users' 
        AND column_name = 'role'
    ) THEN
        ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'user';
    END IF;
END $$;

-- Create index on role column for better query performance
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Update any existing admin users (example - adjust email as needed)
-- UPDATE users SET role = 'admin' WHERE email = 'admin@giphy.local';

-- You can create a default admin user by running:
-- INSERT INTO users (username, email, password, role, created_at)
-- VALUES (
--   'admin',
--   'admin@giphy.local',
--   '$2a$10$YOUR_HASHED_PASSWORD_HERE',  -- Use bcrypt to hash password
--   'admin',
--   NOW()
-- );

-- Verify the changes
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'users' AND column_name = 'role';

-- Display role distribution
SELECT role, COUNT(*) as count 
FROM users 
GROUP BY role;
