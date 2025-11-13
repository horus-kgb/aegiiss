# 🔧 Supabase Connection Troubleshooting

## Issue: "Failed to connect to Supabase"

This error occurs when the application cannot reach your Supabase backend. Here's how to fix it:

---

## ✅ Quick Fixes

### 1. Check Your Supabase Project Status

Visit your Supabase dashboard:
```
https://app.supabase.com/project/oesvjszwvfwgmtpailea
```

**Verify:**
- Project is **active** and not paused
- Project hasn't exceeded free tier limits
- Project hasn't been deleted

### 2. Verify Environment Variables

Your `.env` file should contain:
```bash
VITE_SUPABASE_URL=https://oesvjszwvfwgmtpailea.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Check:**
```bash
cd aegis
cat .env
```

### 3. Restart Development Server

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

**Why:** Environment variables are loaded at Vite startup.

---

## 🌐 Network Issues

### If Supabase Domain Can't Be Reached

**Possible Causes:**
1. **Network Firewall** blocking Supabase domains
2. **DNS Resolution** issues
3. **Corporate Proxy** blocking external APIs
4. **Supabase Project** is paused or deleted

**Testing:**
```bash
# Test connection
ping oesvjszwvfwgmtpailea.supabase.co

# Or use curl
curl -I https://oesvjszwvfwgmtpailea.supabase.co
```

### Solutions

#### A. Check Browser Console
```javascript
// Open browser DevTools (F12)
// Check Network tab for failed requests
```

#### B. Use Supabase Local Development
```bash
# Install Supabase CLI
npm install -g supabase

# Start local Supabase
supabase start

# Update .env for local development
VITE_SUPABASE_URL=http://localhost:54321
VITE_SUPABASE_PUBLISHABLE_KEY=<local_anon_key>
```

#### C. Verify Project is Active
1. Go to https://app.supabase.com
2. Login to your account
3. Check if project exists
4. Verify it's not paused

---

## 🔑 Credential Issues

### Invalid API Key

**Symptoms:**
- 401 Unauthorized errors
- Authentication fails

**Fix:**
1. Go to Supabase Dashboard
2. Settings → API
3. Copy **anon/public** key
4. Update `.env` file:
   ```bash
   VITE_SUPABASE_PUBLISHABLE_KEY=<new_key>
   ```
5. Restart dev server

---

## 🐳 Docker / Container Issues

If running in Docker:

**Dockerfile:**
```dockerfile
# Make sure to expose environment variables
ENV VITE_SUPABASE_URL=""
ENV VITE_SUPABASE_PUBLISHABLE_KEY=""
```

**Docker Run:**
```bash
docker run -e VITE_SUPABASE_URL=... -e VITE_SUPABASE_PUBLISHABLE_KEY=... ...
```

---

## 🖥️ Electron Desktop App

### Environment Variables in Production

Electron apps need environment variables loaded differently:

**Option 1: Embed in Code (NOT RECOMMENDED)**
```javascript
// Only for development/testing
const env = {
  VITE_SUPABASE_URL: "https://...",
  VITE_SUPABASE_PUBLISHABLE_KEY: "..."
};
```

**Option 2: Config File (RECOMMENDED)**
```javascript
// electron/main.js
const config = require('./config.json');

// Create config.json in electron/
{
  "supabaseUrl": "https://...",
  "supabaseKey": "..."
}
```

**Option 3: User Configuration UI**
Let users enter their Supabase credentials in the app settings.

---

## 📝 Step-by-Step Fix

### Step 1: Verify Supabase Project
```bash
# Go to dashboard
open https://app.supabase.com/project/oesvjszwvfwgmtpailea

# Check project status
```

### Step 2: Check Environment File
```bash
cd aegis
cat .env
```

**Should see:**
- ✅ VITE_SUPABASE_URL
- ✅ VITE_SUPABASE_PUBLISHABLE_KEY or VITE_SUPABASE_ANON_KEY

### Step 3: Test Network Connection
```bash
curl -I https://oesvjszwvfwgmtpailea.supabase.co
```

**Expected:** HTTP 200 or 404 (not connection refused)

### Step 4: Restart Dev Server
```bash
npm run dev
```

### Step 5: Check Browser Console
```
F12 → Console tab → Look for errors
```

---

## 🔍 Common Error Messages

### "Failed to connect to Supabase"
**Cause:** Network/DNS issue  
**Fix:** Check internet, firewall, or project status

### "Missing required environment variables"
**Cause:** .env not loaded  
**Fix:** Restart dev server after adding .env

### "Invalid API key"
**Cause:** Wrong or expired key  
**Fix:** Get new key from Supabase dashboard

### "Connection timeout"
**Cause:** Slow network or blocked  
**Fix:** Check firewall/proxy settings

### "CORS error"
**Cause:** Supabase project settings  
**Fix:** Add localhost to allowed origins in Supabase

---

## 🆘 Still Having Issues?

### Debug Mode

Enable detailed logging:
```bash
# Add to .env
VITE_DEBUG=true
```

### Check Logs

**Browser Console:**
```javascript
console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('Supabase Key:', import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
```

**Terminal:**
```bash
npm run dev --verbose
```

### Contact Support

1. Check Supabase Status: https://status.supabase.com
2. Supabase Discord: https://discord.supabase.com
3. Create GitHub issue in your repo

---

## ✅ Success Checklist

- [ ] Supabase project is active
- [ ] Environment variables are set
- [ ] Dev server restarted after .env changes
- [ ] Network connection works
- [ ] No firewall blocking Supabase
- [ ] API keys are correct
- [ ] Browser console shows no errors

---

**Once connection works, you should see the app load at http://localhost:8080** 🎉

