# Fix Runner Environment Variables

## The Error
```
Error: Configuration validation failed:
SUPABASE_SERVICE_KEY: Required
ORG_SECRET_KEY: Required
```

## Quick Fix

The runner service needs two additional environment variables in your `.env.local` file.

### Step 1: Get Supabase Service Role Key

1. Go to https://app.supabase.com
2. Select your project
3. Go to **Settings** → **API**
4. Scroll to **Project API keys**
5. Find **`service_role`** key (NOT the `anon` key!)
6. Click **"Reveal"** to show it
7. Copy the entire key

⚠️ **Important**: The service role key is different from the anon key and has full database access. Keep it secret!

### Step 2: Update .env.local

Edit your `.env.local` file and add these variables:

```env
# Frontend variables (you should already have these)
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Runner service variables (ADD THESE)
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key-here
ORG_SECRET_KEY=1cfa6330093e2dd915b86aeaf6bf3bc7815b9f64f4c9129603de06348f9fb29f
```

**Notes:**
- `SUPABASE_URL` can be the same as `VITE_SUPABASE_URL`
- `SUPABASE_SERVICE_KEY` is different from `VITE_SUPABASE_ANON_KEY` (it's the service_role key)
- `ORG_SECRET_KEY` is already provided above (or generate a new one with `openssl rand -hex 32`)

### Step 3: Restart Runner

After updating `.env.local`:

```bash
cd runner
npm run dev
```

## What Each Variable Does

- **SUPABASE_URL**: Your Supabase project URL (same as frontend)
- **SUPABASE_SERVICE_KEY**: Service role key with full database access (for runner operations)
- **ORG_SECRET_KEY**: Secret key for HMAC signing of authorization artifacts (security feature)

## Verification

The runner should start without errors. You should see:
```
[dotenv] injecting env from .env.local
[info] Tool Runner started on port 3001
```

## Still Having Issues?

1. Make sure `.env.local` is in the project root (not in `runner/` folder)
2. Check that `SUPABASE_SERVICE_KEY` is the service_role key, not the anon key
3. Verify `ORG_SECRET_KEY` is at least 32 characters
4. No quotes or extra spaces around the values

