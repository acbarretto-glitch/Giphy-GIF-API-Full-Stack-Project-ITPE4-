# Quick Admin Setup Guide

## 🚀 Fast Setup (2 Steps)

### Step 1: Add Role Column to Database

Run this SQL in your **Supabase SQL Editor**:

```sql
-- Add role column to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'user';

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
```

### Step 2: Create Admin User

**Option A: Create New Admin User** (Recommended)

Run this SQL to create a new admin account:

```sql
-- Insert default admin user
-- Password: Admin@2025 (hashed with bcrypt)
INSERT INTO users (username, email, password, role, created_at)
VALUES (
  'admin',
  'admin@giphyloopify.com',
  '$2a$10$rK8qT7VNYxZxVr5vY.Eg4.TvG1mJKx9fH6uCEQw2yHnKzPp6xZ3Pq',
  'admin',
  NOW()
)
ON CONFLICT (email) DO NOTHING;
```

**Option B: Promote Existing User to Admin**

If you already have a user account, run this SQL (replace with your email):

```sql
UPDATE users 
SET role = 'admin' 
WHERE email = 'your-email@example.com';
```

---

## 📝 Default Admin Credentials

If you used **Option A** above, use these credentials:

```
📧 Email:    admin@giphyloopify.com
🔑 Password: Admin@2025
```

⚠️ **IMPORTANT**: Change this password immediately after first login!

---

## 🔐 How to Login as Admin

1. Go to the main login page
2. Click the **"Admin"** toggle button (it will turn purple)
3. Enter admin email and password
4. You will be automatically redirected to the admin dashboard

---

## ✅ Verification

To verify the admin user was created correctly, run this SQL:

```sql
SELECT id, username, email, role, created_at 
FROM users 
WHERE role = 'admin';
```

You should see your admin user listed with `role = 'admin'`.

---

## 🛠️ Troubleshooting

### "Could not find the 'role' column"
- Make sure you ran **Step 1** SQL in Supabase
- Refresh your schema cache in Supabase dashboard

### "User already exists"
- Use **Option B** to promote existing user
- Or use a different email address

### "Cannot login as admin"
- Verify role is set to 'admin' in database
- Check that you selected "Admin" toggle before logging in
- Clear browser cache and try again

---

## 🔒 Security Best Practices

1. **Change default password immediately**
2. Use a strong, unique password (minimum 12 characters)
3. Don't share admin credentials
4. Regularly review admin user list
5. Remove admin access when no longer needed

---

## 📚 Additional Resources

- Full documentation: `ADMIN_SYSTEM_README.md`
- Implementation summary: `ADMIN_SYSTEM_SUMMARY.md`
- Database migration: `backend/migrations/add_admin_role.sql`

---

**Setup Time**: ~2 minutes  
**Last Updated**: 2025-01-21
