# 🔧 Fix: "could not find table Public Projects in the schema cache"

This error means Supabase's schema cache is out of sync with your database.

## Quick Fix Steps

### Step 1: Verify Table Exists

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Run this query:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name = 'projects';
```

**Expected Result**: You should see one row with `table_name = 'projects'`

If you see **no rows**, the table doesn't exist. Go to Step 2.

If you see the row, the table exists but Supabase's cache is stale. Go to Step 3.

### Step 2: Create the Table (If Missing)

If the table doesn't exist, run this migration in SQL Editor:

**File**: `supabase/migrations/20250115010000_phase1_schema.sql`

1. Open the file
2. Copy ALL the SQL
3. Paste into SQL Editor
4. Click **"Run"**

This creates all necessary tables including `projects`.

### Step 3: Refresh Schema Cache

If the table exists but you still get the error, try these:

#### Option A: Wait 2-3 Minutes
Supabase's schema cache refreshes automatically. Wait a few minutes and try again.

#### Option B: Clear Browser Cache
1. Open browser DevTools (F12)
2. Go to **Application** tab
3. Click **Clear Storage**
4. Refresh the page

#### Option C: Force Schema Reload
1. In Supabase Dashboard, go to **Settings** → **API**
2. Scroll down and click **"Reload Schema"** (if available)
3. Or restart your Supabase project (Settings → General → Restart)

#### Option D: Recreate Supabase Client
The code has been updated to include schema hints. If you're still seeing the error:

1. **Hard refresh** your browser (Ctrl+Shift+R or Cmd+Shift+R)
2. **Clear localStorage**:
   - Open DevTools (F12)
   - Console tab
   - Run: `localStorage.clear()`
   - Refresh page

### Step 4: Verify RLS Policies

Make sure Row Level Security is set up correctly:

```sql
-- Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename = 'projects';

-- Should show: rowsecurity = true
```

If `rowsecurity = false`, enable it:

```sql
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
```

### Step 5: Check Permissions

Verify your user can access the table:

```sql
-- Check policies
SELECT * FROM pg_policies 
WHERE tablename = 'projects';
```

You should see policies like:
- "Users can view all projects"
- "Users can create projects"

## Still Not Working?

1. **Check Supabase Dashboard** → **Table Editor**
   - Do you see the `projects` table?
   - Can you manually insert a row?

2. **Check Browser Console** (F12)
   - What's the exact error message?
   - Any network errors?

3. **Verify Environment Variables**
   - Is `VITE_SUPABASE_URL` correct?
   - Is `VITE_SUPABASE_ANON_KEY` correct?
   - Check `.env.local` file

4. **Try Direct API Call**
   - Open browser console
   - Run:
   ```javascript
   fetch('YOUR_SUPABASE_URL/rest/v1/projects?select=*', {
     headers: {
       'apikey': 'YOUR_ANON_KEY',
       'Authorization': 'Bearer YOUR_ANON_KEY'
     }
   }).then(r => r.json()).then(console.log)
   ```
   - Replace `YOUR_SUPABASE_URL` and `YOUR_ANON_KEY` with actual values
   - This tests if the API can see the table

## Common Causes

1. **Migrations not applied** - Table doesn't exist
2. **Stale schema cache** - Supabase needs time to refresh
3. **Wrong schema** - Table exists but in wrong schema
4. **RLS blocking** - Policies prevent access
5. **Wrong credentials** - Using wrong project URL/key

