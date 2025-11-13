# Phase 2: Security Implementation Checklist

## Overview
Phase 2 focuses on hardening security controls: RBAC enforcement, scope validation, lab mode safety, and kill-switch functionality.

## Tasks

### 1. Enhanced RBAC Enforcement
- [ ] Implement role checks in Tool Runner before job execution
- [ ] Add role validation to API endpoints
- [ ] Verify user has required role for tool category (red/blue/purple)
- [ ] Add admin override capabilities

### 2. Scope Validation
- [ ] Parse engagement `scope_yaml` (YAML with allowed targets/IPs)
- [ ] Validate job target against engagement scope before execution
- [ ] Reject jobs with out-of-scope targets
- [ ] Log scope violations to audit_logs table

### 3. Lab Mode Enforcement
- [ ] Check tool manifest `requires_lab_mode` flag
- [ ] Verify engagement `lab_mode = true` for destructive tools
- [ ] Require manager approval for destructive tools (add approval workflow)
- [ ] Block execution if lab_mode requirements not met

### 4. Kill-Switch Implementation
- [ ] Enhance `POST /api/jobs/:id/kill` endpoint
- [ ] Find and kill Docker container for job
- [ ] Mark job as `cancelled` in database
- [ ] Clean up temporary volumes
- [ ] Add audit log entry for kill action

### 5. Safety Checks Before Execution
- [ ] Combine scope validation + lab mode + RBAC in pre-execution hook
- [ ] Fail fast with clear error messages
- [ ] Add telemetry for rejected jobs

### 6. Tests
- [ ] Unit tests for scope validation
- [ ] Integration test: reject out-of-scope target
- [ ] Integration test: reject destructive tool without lab_mode
- [ ] Integration test: kill-switch stops container
- [ ] Test RBAC enforcement per role

### 7. Documentation
- [ ] Update README with security features
- [ ] Document scope YAML format
- [ ] Document lab mode usage
- [ ] Add security best practices guide

## Acceptance Criteria

✅ **Scope validation prevents out-of-scope target runs**
   - Job with target not in engagement scope is rejected
   - Clear error message shown to user
   - Violation logged to audit_logs

✅ **Lab mode enforced for destructive tools**
   - Tool with `requires_lab_mode: true` fails if `engagement.lab_mode = false`
   - Error message explains requirement

✅ **Kill-switch works**
   - API call to `/api/jobs/:id/kill` stops container
   - Job status updated to `cancelled`
   - Container removed and volumes cleaned up

✅ **RBAC enforced**
   - Users without required role cannot execute restricted tools
   - Admin role has full access

## Files to Modify/Create

- `runner/src/worker.ts` - Add pre-execution safety checks
- `runner/src/scope.ts` - New file for scope validation
- `runner/src/api.ts` - Enhance kill endpoint
- `runner/src/docker.ts` - Improve killJobContainer function
- `supabase/migrations/XXXXX_phase2_security.sql` - Add approval workflows if needed
- Tests in `runner/src/__tests__/security.test.ts`

## Estimated Time

- Implementation: 4-6 hours
- Testing: 2-3 hours
- Documentation: 1 hour

**Total: ~8-10 hours**

