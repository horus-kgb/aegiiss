# 🔧 Tool Runner Setup Guide

The Tool Runner service requires additional environment variables that are different from the frontend app.

## Required Environment Variables

The runner needs these three variables:

1. **SUPABASE_URL** - Your Supabase project URL (you already have this)
2. **SUPABASE_SERVICE_KEY** - Service role key (different from anon key!)
3. **ORG_SECRET_KEY** - Secret key for authorization (at least 32 characters)
4. **RUNNER_ALLOWED_ORIGINS** - Comma-separated list of URLs allowed to call the runner from the browser (default `*`, but lock it down in production)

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
RUNNER_ALLOWED_ORIGINS=http://localhost:5173
```

**Note**: `SUPABASE_URL` can be the same as `VITE_SUPABASE_URL`, but `SUPABASE_SERVICE_KEY` is different from `VITE_SUPABASE_PUBLISHABLE_KEY`.

## Step 3.5: Start Redis (Queue service)

The Tool Runner will sit at 0% if Redis isn't reachable. Make sure Redis is running **before** starting the runner:

```bash
# Start just Redis
docker-compose up -d redis

# ...or start the whole stack (Postgres + Redis)
make docker-up
```

Verify it is healthy:

```bash
docker ps --filter name=aegis-redis
curl -s http://localhost:3101/health   # after runner starts
```

If you are using a managed Redis instance, set `REDIS_URL` (or `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`) in `.env.local`.

## Step 4: Restart Services

After adding the variables:

```bash
# If running the runner separately:
cd runner
npm run dev

# Or if using docker-compose:
docker-compose restart runner
```

> **Port reminder:** The runner listens on `RUNNER_PORT` (default `3001`). If you change it (e.g. `RUNNER_PORT=3101`), update `VITE_RUNNER_URL` in `.env.local` so the frontend talks to the correct port.

## Verification

The runner should start without the "Configuration validation failed" error.

If you see errors, check:
- ✅ Service role key is correct (not the anon key)
- ✅ ORG_SECRET_KEY is at least 32 characters
- ✅ No extra spaces or quotes around the values


## Step 4: Restart Services

After adding the variables:

```bash
# If running the runner separately:
cd runner
npm run dev

# Or if using docker-compose:
docker-compose restart runner
```

> **Port reminder:** The runner listens on `RUNNER_PORT` (default `3001`). If you change it (e.g. `RUNNER_PORT=3101`), update `VITE_RUNNER_URL` in `.env.local` so the frontend talks to the correct port.

## Verification

The runner should start without the "Configuration validation failed" error.

If you see errors, check:
- ✅ Service role key is correct (not the anon key)
- ✅ ORG_SECRET_KEY is at least 32 characters
- ✅ No extra spaces or quotes around the values


## Step 4: Restart Services

After adding the variables:

```bash
# If running the runner separately:
cd runner
npm run dev

# Or if using docker-compose:
docker-compose restart runner
```

> **Port reminder:** The runner listens on `RUNNER_PORT` (default `3001`). If you change it (e.g. `RUNNER_PORT=3101`), update `VITE_RUNNER_URL` in `.env.local` so the frontend talks to the correct port.

## Verification

The runner should start without the "Configuration validation failed" error.

If you see errors, check:
- ✅ Service role key is correct (not the anon key)
- ✅ ORG_SECRET_KEY is at least 32 characters
- ✅ No extra spaces or quotes around the values


## Step 4: Restart Services

After adding the variables:

```bash
# If running the runner separately:
cd runner
npm run dev

# Or if using docker-compose:
docker-compose restart runner
```

> **Port reminder:** The runner listens on `RUNNER_PORT` (default `3001`). If you change it (e.g. `RUNNER_PORT=3101`), update `VITE_RUNNER_URL` in `.env.local` so the frontend talks to the correct port.

## Verification

The runner should start without the "Configuration validation failed" error.

If you see errors, check:
- ✅ Service role key is correct (not the anon key)
- ✅ ORG_SECRET_KEY is at least 32 characters
- ✅ No extra spaces or quotes around the values


## Step 4: Restart Services

After adding the variables:

```bash
# If running the runner separately:
cd runner
npm run dev

# Or if using docker-compose:
docker-compose restart runner
```

> **Port reminder:** The runner listens on `RUNNER_PORT` (default `3001`). If you change it (e.g. `RUNNER_PORT=3101`), update `VITE_RUNNER_URL` in `.env.local` so the frontend talks to the correct port.

## Verification

The runner should start without the "Configuration validation failed" error.

If you see errors, check:
- ✅ Service role key is correct (not the anon key)
- ✅ ORG_SECRET_KEY is at least 32 characters
- ✅ No extra spaces or quotes around the values

