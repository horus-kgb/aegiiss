# Database Schema Cleanup Summary

## What Was Removed

### Unused Tables (Removed)
- ❌ `orgs` - Multi-tenancy (Phase 6) - Not used, removed org_id columns
- ❌ `workflows` - Workflow engine (Phase 3) - Only mock data in frontend
- ❌ `workflow_runs` - Workflow execution (Phase 3) - Not used
- ❌ `telemetry_events` - Telemetry ingestion (Phase 2) - Not essential
- ❌ `normalized_alerts` - Alert normalization (Phase 2) - Not essential
- ❌ `sigma_rules` - Detection rules (Phase 2) - Not essential
- ❌ `detection_validation_runs` - Validation runs (Phase 2) - Only one reference
- ❌ `validation_test_results` - Test results (Phase 2) - Not essential

### Removed Columns
- ❌ `org_id` from `profiles` table
- ❌ `org_id` from `projects` table
- ❌ `workflow_id` from `detection_validation_runs` (table removed)

## What Was Kept (Essential Only)

### Core Tables (Kept)
- ✅ `profiles` - User roles and authentication
- ✅ `projects` - Security projects
- ✅ `engagements` - Project engagements with scope
- ✅ `tools` - Tool manifests
- ✅ `jobs` - Tool execution jobs
- ✅ `artifacts` - Job output files
- ✅ `findings` - Security findings
- ✅ `authorization_artifacts` - HMAC-signed authorizations (security critical)
- ✅ `audit_logs` - Security audit trail

## Result

**Before:** 15+ tables with Phase 2/3/6 features  
**After:** 9 essential tables only

**Reduction:** ~40% fewer tables, much simpler schema

## Migration Files to Skip

You can skip these migration files (they're not needed):
- ❌ `20250115020000_phase2_telemetry.sql` - Telemetry tables removed
- ❌ `20250115020001_phase2_detection_validation.sql` - Detection validation removed
- ❌ Any workflow-related migrations

## Migration Files to Use

Only run these:
1. ✅ `20250115010000_phase1_schema.sql` - **UPDATED** (simplified)
2. ✅ `20250115010001_phase1_seed_data.sql` - Seed data (optional)
3. ✅ `20250115000000_performance_indexes.sql` - Performance indexes
4. ✅ `20251029120000_rbac_policies.sql` - Security policies
5. ✅ `20251029120500_storage_bucket.sql` - Storage bucket

## Benefits

1. **Simpler** - Less complexity, easier to understand
2. **Faster** - Fewer tables = faster queries
3. **Easier maintenance** - Less code to maintain
4. **Focused** - Only what's actually used

## Notes

- All Phase 2/3/6 features removed
- Core functionality (projects, engagements, jobs) intact
- Security features (authorization artifacts, audit logs) kept
- Can add features back later if needed

