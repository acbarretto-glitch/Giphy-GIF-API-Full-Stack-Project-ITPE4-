# 🚀 Quick Pull & Update Guide

**Use this checklist EVERY TIME you pull changes from GitHub**

---

## ⚡ Quick Steps (2 Minutes)

```bash
# 1. Pull latest code
git pull origin Updated-Version-Gabo.v2

# 2. Update dependencies (if package.json changed)
cd backend && npm install
cd ../frontend && npm install

# 3. Restart servers
# Kill existing Node processes (Ctrl+C in both terminals)
# Terminal 1: cd backend && npm start
# Terminal 2: cd frontend && npm start

# 4. Hard refresh browser
# Press: Ctrl + Shift + R (Windows/Linux)
# Press: Cmd + Shift + R (Mac)
```

---

## 📋 Detailed Checklist

### Before Pulling:
- [ ] Commit or stash your current changes
- [ ] Note which branch you're on: `git branch`

### After Pulling:
- [ ] Check if `package.json` changed: `git diff HEAD@{1} backend/package.json`
- [ ] If YES → Run `npm install` in that directory
- [ ] Check if `.env.example` changed: `git diff HEAD@{1} backend/.env.example`
- [ ] If YES → Update your `.env` file with new variables
- [ ] Restart BOTH backend and frontend servers
- [ ] Hard refresh browser (Ctrl+Shift+R)
- [ ] Test login functionality
- [ ] Check browser console for errors (F12)

---

## 🔴 When Someone Pushes Major Changes

If you see a commit message mentioning:
- "Database migration"
- "New admin features"
- "Authentication changes"
- "Schema update"

**Do this:**

```bash
# 1. Pull the changes
git pull origin Updated-Version-Gabo.v2

# 2. Run database setup
cd backend
node create_supabase_tables.js
node create-default-admin.js

# 3. Clear everything and reinstall
cd backend
rm -rf node_modules package-lock.json
npm install

cd ../frontend
rm -rf node_modules package-lock.json build
npm install

# 4. Restart servers
cd backend && npm start    # Terminal 1
cd frontend && npm start   # Terminal 2

# 5. Clear browser completely
# Ctrl+Shift+Delete → Clear everything
# Then hard refresh: Ctrl+Shift+R
```

---

## 🛠️ Troubleshooting Quick Fixes

### Problem: "404 Not Found" on API calls
```bash
# Solution: Restart backend
cd backend
npm start
```

### Problem: Design looks old/wrong
```bash
# Solution: Clear cache and rebuild
cd frontend
rm -rf build node_modules
npm install
npm start

# Then in browser: Ctrl+Shift+R
```

### Problem: "Invalid credentials" or auth errors
```bash
# Solution: Recreate admin user
cd backend
node create-default-admin.js
```

### Problem: Database connection failed
```bash
# Solution: Check .env file
cat backend/.env
# Verify SUPABASE_URL and SUPABASE_ANON_KEY are correct
```

---

## ⚠️ NEVER Do This After Pulling:

❌ Skip restarting servers  
❌ Skip refreshing browser  
❌ Assume .env is up to date  
❌ Ignore package.json changes  
❌ Pull while servers are running  

---

## ✅ ALWAYS Do This After Pulling:

✅ Check for package.json changes  
✅ Update dependencies if needed  
✅ Restart BOTH servers  
✅ Hard refresh browser  
✅ Check console for errors  
✅ Test core functionality  

---

## 📞 Need Help?

1. Check `TEAM_SETUP_GUIDE.md` for detailed instructions
2. Look for error messages in:
   - Browser console (F12)
   - Backend terminal
   - Frontend terminal
3. Contact team lead with screenshots

---

**Remember:** Most issues are caused by:
- Not restarting servers after pull
- Browser cache
- Outdated dependencies

**The fix:** Restart + Refresh! 🔄
