# Quick Fix: Supabase Connection Error

## The Problem
Your `.env.local` file has placeholder values:
- `https://your-project-id.supabase.co` ❌
- `your-anon-key-here` ❌

These need to be replaced with your **actual** Supabase credentials.

## Quick Solution (3 Steps)

### Step 1: Get Your Supabase Credentials

**If you already have a Supabase project:**
1. Go to https://app.supabase.com
2. Select your project
3. Go to **Settings** → **API**
4. Copy:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon/public key** (long JWT token starting with `eyJ...`)

**If you don't have a Supabase project:**
1. Go to https://supabase.com
2. Sign up (free)
3. Create a new project
4. Wait 2-3 minutes for it to initialize
5. Get credentials from Settings → API

### Step 2: Update .env.local

Edit the file:
```bash
nano .env.local
```

Replace the placeholders with your actual values:
```env
VITE_SUPABASE_URL=https://YOUR-ACTUAL-PROJECT-ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-ACTUAL-ANON-KEY-HERE
```

**Example:**
```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNjIzOTAyMiwiZXhwIjoxOTMxODE1MDIyfQ.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**Important:**
- No quotes around the values
- No spaces before/after the `=`
- Save the file (Ctrl+X, then Y, then Enter in nano)

### Step 3: Restart Dev Server

**Stop the current server:**
- Press `Ctrl+C` in the terminal running `npm run dev`

**Start it again:**
```bash
npm run dev
```

**Refresh your browser** at http://localhost:8080

## Verify It Works

1. The error message should disappear
2. You should be able to sign up/sign in
3. No more "Failed to connect" errors

## Still Having Issues?

1. **Double-check** the credentials are correct (no typos)
2. **Make sure** `.env.local` is in the project root (same folder as `package.json`)
3. **Restart** the dev server completely
4. **Clear** browser cache if needed

## Need Help?

If you have your Supabase credentials ready, I can help you update the `.env.local` file. Just provide:
- Your Supabase Project URL
- Your Supabase anon/public key

