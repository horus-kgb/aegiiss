# 🗄️ Database Setup - Complete Guide

## The Problem
You're getting errors because tables don't exist. You need to run the migrations in the correct order.

## ✅ Solution: Run Migrations in Order

### Step 1: Run the Core Schema Migration (REQUIRED)

**This creates ALL the tables you need:**

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Click **"New Query"**
3. Open file: `supabase/migrations/20250115010000_phase1_schema.sql`
4. Copy **ALL** the SQL (Ctrl+A, Ctrl+C)
5. Paste into SQL Editor
6. Click **"Run"**

This creates:
- ✅ `profiles` table
- ✅ `projects` table
- ✅ `engagements` table
- ✅ `tools` table
- ✅ `jobs` table
- ✅ `artifacts` table
- ✅ `findings` table
- ✅ `audit_logs` table
- ✅ All RLS policies
- ✅ All indexes
- ✅ All triggers

### Step 2: Run Seed Data (Optional but Recommended)

**After Step 1 completes successfully:**

1. Open file: `supabase/migrations/20250115010001_phase1_seed_data.sql`
2. Copy **ALL** the SQL
3. Paste into SQL Editor
4. Click **"Run"**

This adds:
- ✅ Example tool manifests (nmap, nuclei, etc.)
- ✅ Helper functions

### Step 3: Run Additional Migrations (Optional)

Run these in order if you want the full feature set:

1. `supabase/migrations/20250115000000_performance_indexes.sql` - Performance indexes
2. `supabase/migrations/20250116000000_real_tool_execution.sql` - Authorization artifacts
3. `supabase/migrations/20251029120000_rbac_policies.sql` - Enhanced RBAC
4. `supabase/migrations/20251029120500_storage_bucket.sql` - Storage setup

### Step 4: Verify Tables Exist

Run this in SQL Editor:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

You should see: `artifacts`, `audit_logs`, `engagements`, `findings`, `jobs`, `profiles`, `projects`, `tools`

### Step 5: Force Schema Reload

```sql
NOTIFY pgrst, 'reload schema';
```

### Step 6: Test in App

1. Wait 10-15 seconds
2. Clear browser localStorage: Open Console (F12), run `localStorage.clear()`
3. Refresh page (Ctrl+Shift+R)
4. Try creating a project

## ⚠️ Important Notes

- **Run migrations in order** - Each one depends on the previous
- **Use `IF NOT EXISTS`** - Safe to run multiple times
- **Check for errors** - If you see "relation already exists", that's OK
- **One migration at a time** - Don't combine multiple migrations in one query

## 🐛 Troubleshooting

### "relation already exists"
- Some tables already exist - this is OK
- The migration will skip creating existing tables
- Continue with the next migration

### "permission denied"
- Make sure you're logged into Supabase
- Use the SQL Editor (not a custom query tool)

### Still getting "table does not exist" errors
1. Verify tables exist using the query in Step 4
2. Make sure you ran Step 1 (the schema migration)
3. Check that you're using the correct Supabase project

