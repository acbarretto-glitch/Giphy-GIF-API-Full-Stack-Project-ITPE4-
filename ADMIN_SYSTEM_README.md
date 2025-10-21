# Admin Role System Documentation

## Overview

This admin system provides role-based access control (RBAC) for the Giphy application with separate authentication, protected routes, and a comprehensive dashboard for managing users and viewing platform statistics.

## Features

### Backend
- ✅ **Role-based User Model**: Users have a `role` field (user/admin)
- ✅ **Separate Admin Authentication**: Independent login endpoint with dedicated JWT tokens
- ✅ **Admin Middleware**: Protected routes requiring admin privileges
- ✅ **User Management API**: CRUD operations for managing users
- ✅ **Statistics API**: Platform overview and activity metrics
- ✅ **Token Refresh**: Secure admin session management

### Frontend
- ✅ **Admin Portal**: Standalone admin interface
- ✅ **Admin Login**: Dedicated login page with enhanced security
- ✅ **Admin Dashboard**: Statistics overview and user management
- ✅ **Protected Routes**: Session-based access control
- ✅ **User Management UI**: Edit, delete, and promote users
- ✅ **Real-time Stats**: Platform metrics and activity monitoring

## Installation & Setup

### 1. Database Migration

Run the SQL migration to add the role column:

```bash
# Connect to your Supabase project or PostgreSQL database
psql -h your-host -U your-user -d your-database -f backend/migrations/add_admin_role.sql
```

Or execute directly in Supabase SQL Editor:

```sql
ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'user';
CREATE INDEX idx_users_role ON users(role);
```

### 2. Create First Admin User

You can create an admin user in two ways:

#### Option A: Using the API (Requires existing admin)

```bash
curl -X POST http://localhost:5005/api/admin/users/create-admin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "username": "admin",
    "email": "admin@giphy.local",
    "password": "securepassword123"
  }'
```

#### Option B: Direct Database Insert

```sql
-- First, hash your password using bcrypt (use Node.js or online tool)
-- Example: bcrypt.hash('yourpassword', 10)

INSERT INTO users (username, email, password, role, created_at)
VALUES (
  'admin',
  'admin@giphy.local',
  '$2a$10$HASHED_PASSWORD_HERE',
  'admin',
  NOW()
);
```

#### Option C: Update Existing User

```sql
UPDATE users 
SET role = 'admin' 
WHERE email = 'your-email@example.com';
```

### 3. Environment Variables

Add to `backend/.env`:

```env
# Optional: Separate admin JWT secret for enhanced security
ADMIN_JWT_SECRET=your_admin_secret_key_here

# Regular JWT secret (will be used as fallback)
JWT_SECRET=your_jwt_secret_key_here
```

### 4. Start Servers

```bash
# Backend
cd backend
npm start

# Frontend (in another terminal)
cd frontend
npm start
```

## API Endpoints

### Admin Authentication

#### POST `/api/admin/auth/login`
Admin login endpoint (separate from regular user login)

**Request:**
```json
{
  "email": "admin@giphy.local",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Admin login successful",
  "token": "jwt_token_here",
  "admin": {
    "id": "user_id",
    "username": "admin",
    "email": "admin@giphy.local",
    "role": "admin"
  }
}
```

#### GET `/api/admin/auth/profile`
Get admin profile (requires admin token)

**Headers:**
```
Authorization: Bearer <admin_token>
```

#### POST `/api/admin/auth/refresh`
Refresh admin token (requires admin token)

### User Management

#### GET `/api/admin/users?page=1&limit=20`
Get paginated list of users

**Response:**
```json
{
  "users": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

#### GET `/api/admin/users/:id`
Get specific user details

#### PUT `/api/admin/users/:id`
Update user information

**Request:**
```json
{
  "username": "newusername",
  "email": "newemail@example.com",
  "role": "admin"
}
```

#### DELETE `/api/admin/users/:id`
Delete a user (cannot delete yourself)

#### POST `/api/admin/users/create-admin`
Create a new admin user

**Request:**
```json
{
  "username": "newadmin",
  "email": "newadmin@example.com",
  "password": "securepassword"
}
```

### Statistics

#### GET `/api/admin/stats/overview`
Get platform statistics

**Response:**
```json
{
  "totalUsers": 150,
  "totalFavorites": 1250,
  "totalPosts": 45,
  "totalComments": 230,
  "newUsersThisWeek": 12,
  "totalAdmins": 3
}
```

#### GET `/api/admin/stats/activity`
Get user activity statistics

**Response:**
```json
{
  "recentUsers": [...],
  "topActiveUsers": [...]
}
```

## Frontend Usage

### Accessing Admin Portal

1. Login to the main app as a regular user
2. Click the **Admin Portal** button (purple icon) in the top-right controls
3. You'll be presented with the admin login page
4. Login with admin credentials
5. Access the dashboard with stats and user management

### Admin Dashboard Features

#### Overview Tab
- **Total Users**: Number of registered users
- **Total Favorites**: All favorited GIFs across platform
- **Forum Posts**: Number of forum posts created
- **New Users (7 days)**: Recent signups

#### Users Tab
- **View all users**: Paginated list with roles
- **Edit users**: Change username, email, or role
- **Delete users**: Remove users (except yourself)
- **Role badges**: Visual indicators for user/admin roles

### Session Management

- Admin tokens expire after **24 hours** (configurable)
- Automatic logout on token expiration
- Separate session from regular user login
- Stored in `localStorage` as `adminToken`

## Security Features

1. **Separate Authentication**: Admin login uses different endpoint and can use separate JWT secret
2. **Role-based Middleware**: All admin routes protected by `adminAuthMiddleware`
3. **Self-protection**: Admins cannot delete or demote themselves
4. **Token Expiration**: Shorter token lifetime for admin sessions (24h vs 7d for users)
5. **Password Hashing**: bcrypt with salt rounds = 10
6. **Authorization Headers**: Bearer token authentication

## File Structure

```
backend/
├── middleware/
│   ├── auth.js                 # Regular user auth
│   └── adminAuth.js            # Admin-only auth
├── routes/
│   └── admin/
│       ├── auth.js             # Admin authentication routes
│       └── users.js            # User management & stats routes
├── models/
│   └── User.js                 # Updated with role field
└── migrations/
    └── add_admin_role.sql      # Database migration script

frontend/
└── src/
    └── components/
        ├── AdminLogin.js       # Admin login component
        ├── AdminLogin.css      # Admin login styles
        ├── AdminDashboard.js   # Admin dashboard component
        ├── AdminDashboard.css  # Admin dashboard styles
        └── AdminPortal.js      # Admin route protection wrapper
```

## Testing

### Test Admin Login

```bash
curl -X POST http://localhost:5005/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@giphy.local",
    "password": "your_password"
  }'
```

### Test Protected Route

```bash
curl -X GET http://localhost:5005/api/admin/stats/overview \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Test User Management

```bash
# Get all users
curl -X GET http://localhost:5005/api/admin/users \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Update user role
curl -X PUT http://localhost:5005/api/admin/users/USER_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{"role": "admin"}'
```

## Troubleshooting

### Admin login fails with "Access denied"
- Verify user has `role = 'admin'` in database
- Check if role column exists in users table
- Ensure migration was run successfully

### Token validation errors
- Verify `JWT_SECRET` or `ADMIN_JWT_SECRET` in `.env`
- Check token hasn't expired (24h for admin)
- Ensure Bearer token format: `Bearer <token>`

### Cannot access admin routes
- Confirm backend server is running on port 5005
- Check admin token is stored in localStorage
- Verify middleware is properly applied to routes

### Stats showing zero
- Ensure database tables exist (favorites, forum_posts, comments)
- Check Supabase connection
- Verify table names match in admin routes

## Best Practices

1. **Use Strong Passwords**: Require minimum 8 characters for admin accounts
2. **Rotate Secrets**: Change JWT secrets periodically
3. **Limit Admin Access**: Only promote trusted users to admin role
4. **Monitor Admin Actions**: Consider adding audit logging
5. **Regular Backups**: Backup database before bulk user operations
6. **HTTPS Only**: Use HTTPS in production for admin portal
7. **IP Whitelisting**: Consider restricting admin access by IP (production)

## Future Enhancements

- [ ] Audit log system for admin actions
- [ ] Two-factor authentication for admin login
- [ ] Bulk user operations (bulk delete, bulk role change)
- [ ] Content moderation tools
- [ ] Advanced analytics and reporting
- [ ] Email notifications for admin activities
- [ ] Role permissions granularity (super admin, moderator, etc.)

## Support

For issues or questions:
1. Check this documentation
2. Verify environment variables and database schema
3. Check backend logs for detailed error messages
4. Ensure both frontend and backend servers are running

---

**Version:** 1.0.0  
**Last Updated:** 2025  
**Compatibility:** Node.js 14+, React 18+, PostgreSQL/Supabase
