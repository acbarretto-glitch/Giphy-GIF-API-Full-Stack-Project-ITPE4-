# 👥 Team Setup Guide - GiphyLoopify

This guide helps team members set up the project after cloning from GitHub.

---

## 📋 Prerequisites

Before starting, ensure you have:

- **Node.js** v18 or higher ([Download](https://nodejs.org/))
- **npm** v8 or higher (comes with Node.js)
- **Git** installed and configured
- **Supabase Account** (for database)
- **Giphy API Key** ([Get one here](https://developers.giphy.com/dashboard/))

---

## 🚀 First Time Setup (New Team Members)

### Step 1: Clone the Repository

```bash
git clone https://github.com/paul041202/my-project.git
cd my-project/Giphy-master
```

### Step 2: Checkout the Active Branch

```bash
git checkout Updated-Version-Gabo.v2
```

### Step 3: Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Return to project root
cd ..
```

### Step 4: Configure Environment Variables

#### Backend Environment Setup:

```bash
cd backend
cp .env.example .env
```

Then edit `backend/.env` with your actual credentials:

```env
# Required - Get from Supabase Dashboard
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your_actual_anon_key_here

# Required - Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=your_generated_jwt_secret
ADMIN_JWT_SECRET=your_generated_admin_jwt_secret

# Optional - Your Giphy API key
GIPHY_API_KEY=your_giphy_api_key
```

**How to get Supabase credentials:**
1. Go to [Supabase Dashboard](https://app.supabase.com/)
2. Select your project (or create new one)
3. Go to Settings → API
4. Copy `Project URL` → Use as `SUPABASE_URL`
5. Copy `anon/public` key → Use as `SUPABASE_ANON_KEY`

#### Frontend Environment Setup:

```bash
cd ../frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
REACT_APP_GIPHY_API_KEY=your_giphy_api_key_here
```

**How to get Giphy API key:**
1. Go to [Giphy Developers](https://developers.giphy.com/dashboard/)
2. Create an app (or use existing)
3. Copy the API Key

### Step 5: Database Setup

```bash
cd ../backend

# Create database tables
node create_supabase_tables.js

# Create default admin user
node create-default-admin.js
```

**Default Admin Credentials** (change password after first login):
- Email: `admin@giphyloopify.com`
- Password: `Admin@2025`

### Step 6: Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

You should see:
```
✅ Server is running on port 5005
✅ Supabase client initialized successfully
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

Browser should automatically open to http://localhost:3000

---

## 🔄 Daily Development Workflow (After First Setup)

### Pulling Latest Changes

**IMPORTANT:** Every time you pull updates, follow these steps:

```bash
# 1. Pull latest code
git pull origin Updated-Version-Gabo.v2

# 2. Check if package.json changed
git diff HEAD@{1} backend/package.json
git diff HEAD@{1} frontend/package.json

# 3. If package.json changed, reinstall dependencies
cd backend && npm install
cd ../frontend && npm install

# 4. Check if .env.example changed
git diff HEAD@{1} backend/.env.example
git diff HEAD@{1} frontend/.env.example

# 5. If .env.example changed, update your .env file accordingly

# 6. Restart both servers (CRITICAL!)
# Stop current servers (Ctrl+C in both terminals)
# Then restart:
cd backend && npm start    # Terminal 1
cd frontend && npm start   # Terminal 2

# 7. Hard refresh browser
# Windows/Linux: Ctrl + Shift + R
# Mac: Cmd + Shift + R
```

### Quick Pull-and-Run Script

```bash
# Pull latest changes
git pull origin Updated-Version-Gabo.v2

# Update dependencies
cd backend && npm install && cd ../frontend && npm install && cd ..

# Restart servers (kill old ones first)
# Then: cd backend && npm start
# And:  cd frontend && npm start
```

---

## 🛠️ Troubleshooting Common Issues

### Issue 1: "Request failed with status code 404"

**Cause:** Backend server not restarted after pulling new routes

**Solution:**
```bash
# Kill all Node processes
# Windows PowerShell:
Get-Process -Name node | Stop-Process -Force

# Then restart servers
cd backend && npm start
cd frontend && npm start
```

---

### Issue 2: Design Looks Different / Old Design

**Causes:**
- Browser cache
- Old node_modules
- Build cache

**Solution:**
```bash
# 1. Clear browser cache
# Ctrl + Shift + Delete → Clear cached images and files

# 2. Hard refresh
# Ctrl + Shift + R (Windows/Linux)
# Cmd + Shift + R (Mac)

# 3. Clear build cache
cd frontend
rm -rf build node_modules package-lock.json
npm install

# 4. Restart frontend
npm start
```

---

### Issue 3: Functions Not Working / Breaking

**Causes:**
- Missing environment variables
- Database not synced
- Dependencies out of date

**Solution:**
```bash
# 1. Verify .env files exist and are correct
cat backend/.env
cat frontend/.env

# 2. Verify database connection
cd backend
node -e "const supabase = require('./config/supabase'); console.log('Supabase:', supabase ? 'OK' : 'FAIL');"

# 3. Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# 4. Check for database migrations
node create_supabase_tables.js
```

---

### Issue 4: Admin Login Not Working

**Cause:** Admin user not created in your database

**Solution:**
```bash
cd backend
node create-default-admin.js
```

Then login with:
- Email: `admin@giphyloopify.com`
- Password: `Admin@2025`

---

### Issue 5: "Invalid admin credentials"

**Cause:** Different JWT_SECRET or password hash issue

**Solution:**
```bash
cd backend

# Delete and recreate admin user
node -e "const supabase = require('./config/supabase'); const bcrypt = require('bcryptjs'); (async () => { await supabase.from('users').delete().eq('email', 'admin@giphyloopify.com'); const hash = await bcrypt.hash('Admin@2025', 10); await supabase.from('users').insert([{ username: 'admin', email: 'admin@giphyloopify.com', password: hash, role: 'admin', created_at: new Date().toISOString() }]); console.log('Admin recreated!'); })();"
```

---

## 📦 Dependency Management

### Checking for Updates

```bash
# Check for outdated packages
cd backend
npm outdated

cd ../frontend
npm outdated
```

### Updating Dependencies

```bash
# Update all dependencies (be careful in production!)
cd backend
npm update

cd ../frontend
npm update
```

### Fixing Vulnerabilities

```bash
cd frontend
npm audit fix

# If that doesn't work:
npm audit fix --force  # ⚠️ May cause breaking changes
```

---

## 🔍 Verification Checklist

After setup, verify everything works:

- [ ] Backend running on http://localhost:5005
- [ ] Frontend running on http://localhost:3000
- [ ] Backend health check returns OK: http://localhost:5005/health
- [ ] Login page loads with User/Admin toggle
- [ ] Can create new user account (User toggle)
- [ ] Can login as admin (Admin toggle, credentials above)
- [ ] GIF search works (requires Giphy API key)
- [ ] Forum posts visible
- [ ] No console errors (F12 → Console tab)

---

## 🆘 Getting Help

If you're stuck:

1. **Check Console Errors:**
   - Browser: F12 → Console tab
   - Backend: Terminal running `npm start`

2. **Verify Services Running:**
   ```bash
   # Windows PowerShell:
   netstat -ano | findstr :5005  # Backend
   netstat -ano | findstr :3000  # Frontend
   ```

3. **Check Database Connection:**
   ```bash
   cd backend
   node test-supabase.js
   ```

4. **Contact Team Lead** with:
   - Error message screenshot
   - Console logs
   - Your Node/npm versions: `node -v && npm -v`

---

## 📝 Git Workflow

### Creating a Branch for Your Work

```bash
# Create and switch to new branch
git checkout -b feature/your-feature-name

# Make your changes
# ... edit files ...

# Commit changes
git add .
git commit -m "Description of your changes"

# Push to GitHub
git push origin feature/your-feature-name
```

### Syncing with Main Branch

```bash
# Switch to main development branch
git checkout Updated-Version-Gabo.v2

# Pull latest changes
git pull origin Updated-Version-Gabo.v2

# Switch back to your branch
git checkout feature/your-feature-name

# Merge latest changes
git merge Updated-Version-Gabo.v2
```

---

## 🚨 Important Notes

### DO NOT Commit These Files:
- ❌ `backend/.env` (contains secrets)
- ❌ `frontend/.env` (contains API keys)
- ❌ `node_modules/` (too large, installed via npm)
- ❌ `package-lock.json` conflicts (resolve carefully)

### DO Commit These Files:
- ✅ `backend/.env.example`
- ✅ `frontend/.env.example`
- ✅ Source code changes
- ✅ Documentation updates
- ✅ Configuration files

---

## 🎯 Quick Reference Commands

```bash
# Check Node/npm versions
node -v && npm -v

# Install dependencies
npm install

# Start backend
cd backend && npm start

# Start frontend
cd frontend && npm start

# Run tests
npm test

# Check for errors
npm run lint

# Build for production
npm run build
```

---

**Last Updated:** 2025-10-23  
**Active Branch:** Updated-Version-Gabo.v2  
**Maintainer:** Gabo (gabo@giphy.local)

---

## 🎉 You're All Set!

If you've completed all steps successfully, you should have:
- ✅ Project running locally
- ✅ Database connected
- ✅ Admin access working
- ✅ All features functional

Happy coding! 🚀
