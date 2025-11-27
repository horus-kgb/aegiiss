# Fix: "Could not find table 'Public Project' in the schema cache"

## Problem
When trying to create a new project, you get an error:
```
could not find table "Public Project" in the schema cache
```

## Root Cause
The database migrations haven't been applied to your Supabase project. The `projects` table doesn't exist yet.

## Solution: Apply Database Migrations

### Step 1: Go to Supabase SQL Editor
1. Open your Supabase dashboard: https://app.supabase.com
2. Select your project (hiktzoavhqruwteyxgnw)
3. Click **SQL Editor** in the left sidebar
4. Click **"New Query"**

### Step 2: Run Migrations in Order

Run these migration files **in this exact order**:

#### 1. First Migration (Core Schema)
**File:** `supabase/migrations/20250115010000_phase1_schema.sql`

1. Open the file: `supabase/migrations/20250115010000_phase1_schema.sql`
2. Copy **ALL** the SQL content
3. Paste into Supabase SQL Editor
4. Click **"Run"** (or press Ctrl+Enter)
5. Wait for it to complete (should see "Success")

#### 2. Seed Data (Optional but Recommended)
**File:** `supabase/migrations/20250115010001_phase1_seed_data.sql`

1. Open the file
2. Copy all SQL
3. Paste and run in SQL Editor

#### 3. Telemetry Tables
**File:** `supabase/migrations/20250115020000_phase2_telemetry.sql`

1. Open the file
2. Copy all SQL
3. Paste and run

#### 4. Detection Validation
**File:** `supabase/migrations/20250115020001_phase2_detection_validation.sql`

1. Open the file
2. Copy all SQL
3. Paste and run

#### 5. Performance Indexes
**File:** `supabase/migrations/20250115000000_performance_indexes.sql`

1. Open the file
2. Copy all SQL
3. Paste and run

#### 6. RBAC Policies
**File:** `supabase/migrations/20251029120000_rbac_policies.sql`

1. Open the file
2. Copy all SQL
3. Paste and run

#### 7. Storage Bucket
**File:** `supabase/migrations/20251029120500_storage_bucket.sql`

1. Open the file
2. Copy all SQL
3. Paste and run

### Step 3: Verify Tables Were Created

Run this query in SQL Editor to verify:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('projects', 'engagements', 'jobs', 'findings', 'artifacts')
ORDER BY table_name;
```

You should see all 5 tables listed.

### Step 4: Test Project Creation

1. Go back to your app: http://localhost:8080
2. Try creating a project again
3. It should work now!

---

## Quick Migration Script

If you want to run all migrations at once, you can combine them:

1. Open all migration files in order
2. Copy all SQL content
3. Paste into one big query in SQL Editor
4. Run it

**Note:** Make sure to run them in the order listed above!

---

## Troubleshooting

### Error: "relation already exists"
- Some tables might already exist
- This is OK - the migrations use `CREATE TABLE IF NOT EXISTS`
- Continue with the next migration

### Error: "permission denied"
- Make sure you're using the SQL Editor (not the Table Editor)
- You should have admin access to your Supabase project

### Error: "syntax error"
- Check that you copied the entire migration file
- Make sure there are no extra characters
- Try running one migration at a time

### Still Getting the Error?
1. **Clear browser cache** - The error might be cached
2. **Refresh the page** - Hard refresh (Ctrl+Shift+R)
3. **Check Supabase logs** - Go to Logs → API Logs to see detailed errors
4. **Verify table exists** - Run the verification query above

---

## What These Migrations Create

- ✅ `projects` table - For storing security projects
- ✅ `engagements` table - For storing project engagements
- ✅ `jobs` table - For storing tool execution jobs
- ✅ `findings` table - For storing security findings
- ✅ `artifacts` table - For storing job artifacts
- ✅ `profiles` table - For user profiles
- ✅ `tools` table - For tool manifests
- ✅ Row-Level Security (RLS) policies
- ✅ Database indexes for performance
- ✅ Storage bucket for artifacts

---

## After Running Migrations

Once migrations are complete:
1. ✅ Projects table will exist
2. ✅ You can create projects
3. ✅ You can create engagements
4. ✅ You can run jobs
5. ✅ Everything should work!

---

**Need Help?** Check the Supabase SQL Editor logs for detailed error messages.

