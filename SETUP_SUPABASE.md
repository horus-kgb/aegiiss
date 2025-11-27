# Quick Supabase Setup Guide

## The Issue
The app is trying to connect to an old/invalid Supabase URL: `oesvjszwvfwgmtpailea.supabase.co`

## Solution: Add Your Supabase Credentials

### Step 1: Get Your Supabase Credentials

1. Go to https://app.supabase.com
2. Select your project (or create a new one)
3. Go to **Settings** → **API**
4. Copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (the long JWT token)

### Step 2: Update .env.local

Edit the `.env.local` file in the project root:

```bash
nano .env.local
```

Replace the placeholder values with your actual credentials:

```env
VITE_SUPABASE_URL=https://your-actual-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-actual-anon-key-here
```

**Important:** 
- Replace `your-actual-project-id` with your real Supabase project ID
- Replace `your-actual-anon-key-here` with your real anon/public key
- Do NOT include quotes around the values

### Step 3: Restart Dev Server

After updating `.env.local`, restart the dev server:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

### Step 4: Verify

1. Open http://localhost:8080
2. The Supabase connection error should be gone
3. You should be able to sign up/sign in

## Example .env.local

```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNjIzOTAyMiwiZXhwIjoxOTMxODE1MDIyfQ.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

## Troubleshooting

### Still seeing the error?
1. Make sure `.env.local` is in the project root (same directory as `package.json`)
2. Make sure the file doesn't have extra spaces or quotes
3. Restart the dev server completely
4. Clear browser cache/localStorage if needed

### Need to create a new Supabase project?
See `HOW_TO_GET_SUPABASE_CREDENTIALS.md` for detailed instructions.

