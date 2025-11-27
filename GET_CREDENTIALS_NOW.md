# 🔑 Quick Guide: Get Your Supabase Credentials

## Step-by-Step Instructions

### Option A: If You Already Have a Supabase Account

1. **Go to Supabase Dashboard**
   - Visit: https://app.supabase.com
   - Log in with your account

2. **Select Your Project**
   - If you have a project, click on it
   - If you don't have a project, see Option B below

3. **Get Your Credentials**
   - Click **⚙️ Settings** (gear icon in left sidebar)
   - Click **🔑 API** in the settings menu
   - You'll see two important values:

   **📋 Project URL:**
   ```
   https://xxxxxxxxxxxxxx.supabase.co
   ```
   Copy this entire URL

   **📋 anon public key:**
   ```
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxx...
   ```
   Copy this entire key (it's very long, make sure you get it all)

---

### Option B: Create a New Supabase Project (Free)

1. **Sign Up / Log In**
   - Go to: https://supabase.com
   - Click **"Start your project"** or **"Sign In"**
   - Create a free account if needed

2. **Create New Project**
   - Click **"New Project"** button
   - Fill in:
     - **Name:** AEGIS (or any name)
     - **Database Password:** Create a strong password (save it!)
     - **Region:** Choose closest to you
     - **Pricing Plan:** Free tier
   - Click **"Create new project"**
   - Wait 2-3 minutes for initialization

3. **Get Your Credentials**
   - Once ready, go to **⚙️ Settings** → **🔑 API**
   - Copy **Project URL** and **anon public key**

---

## Step 2: Update Your .env.local File

After you have your credentials, update the file:

```bash
nano .env.local
```

Replace the placeholder values:

```env
VITE_SUPABASE_URL=https://your-actual-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-actual-anon-key-here
```

**Important:**
- Replace `your-actual-project-id` with your real Supabase project ID
- Replace `your-actual-anon-key-here` with your real anon key (the long JWT token)
- Do NOT include quotes around the values
- Make sure there are no extra spaces

**Example:**
```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNjIzOTAyMiwiZXhwIjoxOTMxODE1MDIyfQ.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

Save the file (Ctrl+X, then Y, then Enter)

---

## Step 3: Apply Database Migrations

After setting up credentials, you need to run the database migrations:

1. In Supabase dashboard, go to **SQL Editor**
2. Click **"New Query"**
3. Open and run these migration files in order:
   - `supabase/migrations/20250115010000_phase1_schema.sql`
   - `supabase/migrations/20250115010001_phase1_seed_data.sql`
   - `supabase/migrations/20250115020000_phase2_telemetry.sql`
   - `supabase/migrations/20250115020001_phase2_detection_validation.sql`
   - `supabase/migrations/20250115000000_performance_indexes.sql`
   - `supabase/migrations/20251029120000_rbac_policies.sql`
   - `supabase/migrations/20251029120500_storage_bucket.sql`

For each file:
- Copy ALL the SQL content
- Paste into Supabase SQL Editor
- Click **"Run"**

---

## Step 4: Restart Dev Server

After updating `.env.local`:

```bash
# The dev server should auto-reload, but if not:
# Press Ctrl+C to stop it, then:
npm run dev
```

---

## Step 5: Test in Browser

1. Open: http://localhost:8080
2. You should see the login page (no errors!)
3. Try creating an account or signing in

---

## 🆘 Troubleshooting

### "Invalid API key"
- Make sure you copied the entire anon key (it's very long)
- Check for extra spaces or quotes
- Get a fresh key from Settings → API

### "Project not found"
- Double-check the Project URL is correct
- Make sure the project is active (not paused)

### Still having issues?
- Check browser console (F12) for specific errors
- Make sure `.env.local` is in the project root
- Restart the dev server completely

---

## ✅ Quick Checklist

- [ ] Got Supabase Project URL
- [ ] Got anon/public key
- [ ] Updated `.env.local` with real credentials
- [ ] Applied database migrations
- [ ] Restarted dev server
- [ ] Opened http://localhost:8080
- [ ] No errors in browser console

