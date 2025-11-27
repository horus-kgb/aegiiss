# ⚠️ URGENT: Update .env.local File

## The Problem
Your `.env.local` file has **placeholder values** and is **missing required runner variables**.

## Current Status
Your `.env.local` currently has:
- ❌ `VITE_SUPABASE_URL=https://your-project-id.supabase.co` (placeholder)
- ❌ `VITE_SUPABASE_ANON_KEY=your-anon-key-here` (placeholder)
- ❌ Missing `SUPABASE_URL`
- ❌ Missing `SUPABASE_SERVICE_KEY`
- ❌ Missing `ORG_SECRET_KEY`

## Quick Fix (5 minutes)

### Step 1: Get Your Supabase Credentials

1. Go to **https://app.supabase.com**
2. Select your project (or create one)
3. Go to **Settings** → **API**
4. Copy these values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (for frontend)
   - **service_role key** (for runner - click "Reveal" to see it)

### Step 2: Edit .env.local

```bash
nano .env.local
```

### Step 3: Replace ALL Content

Delete everything and paste this template, then replace the placeholders:

```env
# Frontend Supabase Configuration
VITE_SUPABASE_URL=https://YOUR-ACTUAL-PROJECT-ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-ACTUAL-ANON-KEY-HERE

# Runner Service Configuration
SUPABASE_URL=https://YOUR-ACTUAL-PROJECT-ID.supabase.co
SUPABASE_SERVICE_KEY=YOUR-ACTUAL-SERVICE-ROLE-KEY-HERE
ORG_SECRET_KEY=1cfa6330093e2dd915b86aeaf6bf3bc7815b9f64f4c9129603de06348f9fb29f
```

**Replace:**
- `YOUR-ACTUAL-PROJECT-ID` → Your real Supabase project ID
- `YOUR-ACTUAL-ANON-KEY-HERE` → Your real anon/public key
- `YOUR-ACTUAL-SERVICE-ROLE-KEY-HERE` → Your real service_role key

### Step 4: Save and Restart

1. Save: `Ctrl+X`, then `Y`, then `Enter`
2. Restart runner: `cd runner && npm run dev`

## Example (What It Should Look Like)

```env
# Frontend
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNjIzOTAyMiwiZXhwIjoxOTMxODE1MDIyfQ.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Runner
SUPABASE_URL=https://abcdefghijklmnop.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoic2VydmljZV9yb2xlIiwiaWF0IjoxNjE2MjM5MDIyLCJleHAiOjE5MzE4MTUwMjJ9.yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy
ORG_SECRET_KEY=1cfa6330093e2dd915b86aeaf6bf3bc7815b9f64f4c9129603de06348f9fb29f
```

## Important Notes

1. **No quotes** around values
2. **No spaces** before/after `=`
3. **service_role key** is different from anon key
4. **ORG_SECRET_KEY** is already provided (don't change it)

## Still Getting Errors?

1. Make sure you replaced ALL placeholders
2. Check for typos in the values
3. Verify the service_role key is correct (not the anon key)
4. Restart the runner completely (stop with Ctrl+C, then start again)

