# 🚀 Quick Fix: Apply Database Migrations

## The Problem
You're getting: "could not find the table public.projects"

This means the database tables haven't been created yet.

## Simple Solution (Recommended)

### Step 1: Apply ONLY the Core Migration

**This is the only migration you MUST run:**

File: `supabase/migrations/20250909113707_ff746b01-bf80-40b9-a6ce-6da4c11496ae.sql`

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Click **"New Query"**
3. Open the file: `supabase/migrations/20250909113707_ff746b01-bf80-40b9-a6ce-6da4c11496ae.sql`
4. Copy **ALL** the SQL (Ctrl+A, Ctrl+C)
5. Paste into SQL Editor
6. Click **"Run"**

This creates:
- ✅ `projects` table (fixes your error!)
- ✅ `engagements` table
- ✅ `jobs` table
- ✅ `profiles` table
- ✅ All necessary policies

### Step 2: Test

After running the migration:
1. Go to **Table Editor** in Supabase
2. You should see `projects` table
3. Try creating a project in the app

## Optional: Additional Migrations

You can skip these for now - they're optional:

- ❌ `20251029120000_rbac_policies.sql` - Optional (makes policies more restrictive)
- ❌ `20250909114107_*.sql` - Optional (seed data)
- ❌ `20251029120500_storage_bucket.sql` - Optional (storage setup)

## Troubleshooting

### "relation already exists"
- Some tables already exist
- This is OK - the migration will skip creating existing tables
- Continue with the migration

### "permission denied"
- Make sure you're logged into Supabase
- Use the SQL Editor (not a custom query tool)

### Still getting errors?
Run this query in SQL Editor to check what tables exist:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

You should see: `projects`, `engagements`, `jobs`, `profiles`, etc.

