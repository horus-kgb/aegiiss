# Migration Order - Run These in Supabase SQL Editor

## Run Migrations in This Exact Order:

### 1. **FIRST: Core Schema** 
**File:** `20250115010000_phase1_schema.sql`
- Creates all core tables (profiles, projects, engagements, jobs, artifacts, findings, tools, audit_logs)
- Sets up RLS policies
- Creates indexes
- **Run this FIRST** - everything else depends on it

### 2. **SECOND: Authorization Artifacts**
**File:** `20250116000000_real_tool_execution.sql`
- Adds `authorization_artifacts` table
- Adds `action_hash` to audit_logs
- Adds additional security features
- **Run this SECOND** - needs engagements table from step 1

### 3. **THIRD: RBAC Policies**
**File:** `20251029120000_rbac_policies.sql`
- Updates/refines Row-Level Security policies
- **Run this THIRD** - needs all tables from step 1

### 4. **FOURTH: Performance Indexes**
**File:** `20250115000000_performance_indexes.sql`
- Adds additional performance indexes
- **Run this FOURTH** - needs all tables to exist

### 5. **FIFTH: Storage Bucket**
**File:** `20251029120500_storage_bucket.sql`
- Creates Supabase Storage bucket for artifacts
- **Run this FIFTH** - independent, can run anytime

### 6. **SIXTH: Seed Data (Optional)**
**File:** `20250115010001_phase1_seed_data.sql`
- Adds sample tool manifests (Nmap, etc.)
- Adds helper functions
- **Run this LAST** - optional, for testing

---

## Quick Copy-Paste Order:

1. Open `20250115010000_phase1_schema.sql` → Copy all → Paste in SQL Editor → Run
2. Open `20250116000000_real_tool_execution.sql` → Copy all → Paste → Run
3. Open `20251029120000_rbac_policies.sql` → Copy all → Paste → Run
4. Open `20250115000000_performance_indexes.sql` → Copy all → Paste → Run
5. Open `20251029120500_storage_bucket.sql` → Copy all → Paste → Run
6. Open `20250115010001_phase1_seed_data.sql` → Copy all → Paste → Run (optional)

---

## Important Notes:

- ✅ Run them **one at a time** in order
- ✅ Wait for each to complete before running the next
- ✅ If you see "relation already exists" errors, that's OK - continue
- ✅ The seed data file is **optional** - only run if you want sample data

---

## After Running Migrations:

1. Verify tables exist:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('projects', 'engagements', 'jobs', 'findings', 'artifacts', 'tools', 'profiles', 'authorization_artifacts', 'audit_logs')
ORDER BY table_name;
```

2. You should see all 9 tables listed

3. Try creating a project in the app - it should work now!

