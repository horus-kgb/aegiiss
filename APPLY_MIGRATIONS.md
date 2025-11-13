# 🗄️ Apply Database Migrations

The error "could not find the table public.projects" means the database tables haven't been created yet. You need to apply the migrations.

## Quick Fix: Apply Migrations in Supabase

### Step 1: Open Supabase SQL Editor

1. Go to **https://app.supabase.com**
2. Select your project
3. Click **"SQL Editor"** in the left sidebar
4. Click **"New Query"**

### Step 2: Apply Migrations

Apply these migrations **in order** (copy and paste each one, then click "Run"):

#### Migration 1: Core Schema (Required)
File: `supabase/migrations/20250909113707_ff746b01-bf80-40b9-a6ce-6da4c11496ae.sql`

This creates:
- `profiles` table
- `projects` table ✅ (this is what you need!)
- `engagements` table
- `jobs` table
- `findings` table
- `workflows` table
- And RLS policies

**Action**: Open the file, copy ALL the SQL, paste into SQL Editor, click "Run"

#### Migration 2: Seed Data (Optional but recommended)
File: `supabase/migrations/20250909114107_73625cd6-cc1b-4856-a265-6eb9a9b11bfd.sql`

**Action**: Copy, paste, run

#### Migration 3: RBAC Policies
File: `supabase/migrations/20251029120000_rbac_policies.sql`

**Action**: Copy, paste, run

#### Migration 4: Storage Bucket
File: `supabase/migrations/20251029120500_storage_bucket.sql`

**Action**: Copy, paste, run

### Step 3: Verify

After running the first migration, verify the table exists:

1. In Supabase, go to **"Table Editor"** in the left sidebar
2. You should see `projects` table listed
3. Try creating a project in the app again

## Alternative: Use Supabase CLI (Advanced)

If you have Supabase CLI installed:

```bash
cd /home/falcon/Downloads/aegis/aegis
supabase db push
```

## Troubleshooting

### "relation already exists"
- Some migrations may have already been applied
- Skip that migration and continue with the next one

### "permission denied"
- Make sure you're logged in as the project owner
- Or use the service role key in SQL Editor

### Still getting errors?
1. Check the SQL Editor for any error messages
2. Verify you're in the correct project
3. Try refreshing the app after applying migrations

