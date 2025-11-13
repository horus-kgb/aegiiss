# 🔧 Tool Runner Setup Guide

The Tool Runner service requires additional environment variables that are different from the frontend app.

## Required Environment Variables

The runner needs these three variables:

1. **SUPABASE_URL** - Your Supabase project URL (you already have this)
2. **SUPABASE_SERVICE_KEY** - Service role key (different from anon key!)
3. **ORG_SECRET_KEY** - Secret key for authorization (at least 32 characters)

## Step 1: Get Service Role Key

1. Go to **Supabase Dashboard**: https://app.supabase.com
2. Select your project
3. Go to **Settings** (⚙️ icon) → **API**
4. Scroll down to **Project API keys** section
5. Find the **`service_role`** key (NOT the `anon` key!)
6. Click **"Reveal"** to show it
7. Copy the entire key (it starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

⚠️ **IMPORTANT**: The service role key bypasses Row Level Security. Keep it secret and never commit it to Git!

## Step 2: Generate ORG_SECRET_KEY

I've already generated one for you:
```
1cfa6330093e2dd915b86aeaf6bf3bc7815b9f64f4c9129603de06348f9fb29f
```

Or generate a new one:
```bash
openssl rand -hex 32
```

## Step 3: Add to .env.local

Add these three variables to your `.env.local` file:

```bash
cd /home/falcon/Downloads/aegis/aegis
nano .env.local
```

Add these lines (you already have VITE_SUPABASE_URL, just add the other two):

```env
# Frontend variables (you already have these)
VITE_SUPABASE_URL=https://rdftmmrhyiolykgieqtv.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Runner service variables (ADD THESE)
SUPABASE_URL=https://rdftmmrhyiolykgieqtv.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key-here
ORG_SECRET_KEY=1cfa6330093e2dd915b86aeaf6bf3bc7815b9f64f4c9129603de06348f9fb29f
```

**Note**: `SUPABASE_URL` can be the same as `VITE_SUPABASE_URL`, but `SUPABASE_SERVICE_KEY` is different from `VITE_SUPABASE_PUBLISHABLE_KEY`.

## Step 4: Restart Services

After adding the variables:

```bash
# If running the runner separately:
cd runner
npm run dev

# Or if using docker-compose:
docker-compose restart runner
```

## Verification

The runner should start without the "Configuration validation failed" error.

If you see errors, check:
- ✅ Service role key is correct (not the anon key)
- ✅ ORG_SECRET_KEY is at least 32 characters
- ✅ No extra spaces or quotes around the values

