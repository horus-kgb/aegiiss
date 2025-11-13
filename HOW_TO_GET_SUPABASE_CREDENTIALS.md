# 🔑 How to Get Supabase Credentials

## Quick Guide to Set Up Your Supabase Project

---

## 📋 Option 1: Create a NEW Supabase Project (Recommended)

### Step 1: Sign Up / Login
1. Go to: **https://supabase.com**
2. Click **"Start your project"** or **"Sign In"**
3. Create a free account if you don't have one
4. Login to your dashboard

### Step 2: Create New Project
1. Click **"New Project"** button
2. Fill in details:
   - **Name:** AEGIS (or any name you prefer)
   - **Database Password:** Create a strong password (save this!)
   - **Region:** Choose closest to you
   - **Pricing Plan:** Free tier works perfectly
3. Click **"Create new project"**
4. Wait 2-3 minutes for project to initialize

### Step 3: Get Your Credentials
1. Once project is ready, go to **Settings** (gear icon in sidebar)
2. Click **"API"** in the left menu
3. You'll see two sections:

**Project URL:**
```
https://xxxxxxxxxxxxxx.supabase.co
```
Copy this → This is your `VITE_SUPABASE_URL`

**Project API keys:**
Look for **anon/public** key:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxx...
```
Copy this → This is your `VITE_SUPABASE_PUBLISHABLE_KEY`

### Step 4: Update Your .env.local
```bash
cd /home/falcon/Downloads/aegis/aegis
nano .env.local
```

Replace with your new credentials:
```env
VITE_SUPABASE_URL=https://your-new-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_actual_anon_key_here
```

Save and exit (Ctrl+X, Y, Enter)

### Step 5: Apply Database Migrations
1. In Supabase dashboard, go to **SQL Editor**
2. Click **"New Query"**
3. Open our migration file: `supabase/migrations/20250909113707_ff746b01-bf80-40b9-a6ce-6da4c11496ae.sql`
4. Copy ALL the SQL and paste into Supabase SQL Editor
5. Click **"Run"**
6. Repeat for other migration files:
   - `20250909114107_73625cd6-cc1b-4856-a265-6eb9a9b11bfd.sql`
   - `20251029120000_rbac_policies.sql`
   - `20251029120500_storage_bucket.sql`
   - `20250115000000_performance_indexes.sql` (the one we created!)

---

## 📋 Option 2: Use Existing Supabase Project

If you already have a Supabase project:

### Step 1: Login to Dashboard
1. Go to: **https://app.supabase.com**
2. Login with your account

### Step 2: Find Your Project
1. Look for project: `oesvjszwvfwgmtpailea`
2. Click on it

### Step 3: Check Project Status
- If you see a dashboard → Project is active ✅
- If you see "Paused" → Click "Restore" or upgrade plan
- If project doesn't exist → Use Option 1 (create new)

### Step 4: Get Credentials
1. **Settings** → **API**
2. Copy **Project URL**
3. Copy **anon/public** key

---

## 🎯 Visual Guide

### Where to Find API Settings:
```
Supabase Dashboard
    ↓
⚙️ Settings (left sidebar)
    ↓
🔑 API
    ↓
📋 Project URL: https://xxxxx.supabase.co
📋 anon/public key: eyJhbGc...
```

---

## ⚙️ After Getting Credentials

### 1. Update .env.local
```bash
cd /home/falcon/Downloads/aegis/aegis
cat .env.local  # Check current
nano .env.local # Edit with your credentials
```

### 2. Restart Dev Server
```bash
pkill -f vite
npm run dev
```

### 3. Verify It Works
1. Open browser: http://localhost:8080
2. Should see login page (not error!)
3. Create account or sign in

---

## 🔐 Security Notes

- ✅ The **anon/public** key is SAFE to use in frontend
- ✅ Never commit `.env.local` to Git
- ✅ Never share your **service_role** key (that's server-side only)
- ✅ Supabase free tier includes:
  - 2 projects
  - 500MB database
  - 5GB bandwidth/month
  - Unlimited auth users

---

## 🆘 Common Issues

### "Project not found"
→ Project was deleted or never created
→ **Solution:** Create new project (Option 1)

### "Invalid API key"
→ Wrong key copied
→ **Solution:** Get fresh key from Settings → API

### "Project paused"
→ Free tier limits exceeded
→ **Solution:** Upgrade plan or create new project

### "Timeout error"
→ Network issues
→ **Solution:** Check firewall/VPN settings

---

## 📺 Quick Video Guide (Conceptual)

```
1. Sign up at supabase.com
2. Click "New Project"
3. Wait for initialization
4. Go to Settings → API
5. Copy URL and anon key
6. Paste into .env.local
7. Run migrations in SQL Editor
8. Restart dev server
```

---

## ✅ Success Checklist

- [ ] Created Supabase account
- [ ] Created new project
- [ ] Copied Project URL
- [ ] Copied anon/public key
- [ ] Updated .env.local with credentials
- [ ] Applied database migrations
- [ ] Restarted dev server
- [ ] Opened http://localhost:8080
- [ ] Saw login page (no errors!)
- [ ] Created test account
- [ ] Logged in successfully

---

**Need help? Check console errors in browser (F12) for specific issues!**

