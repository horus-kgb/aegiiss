## Hooks Test Coverage Plan

- **Target hooks**: `useTools`, `useJobs`, `useCreateJob`, `useJobControl`, `useJobLogsSSE`.
- **Test framework**: add Vitest + @testing-library/react to mirror component runtime while keeping Vite tooling.
- **Shared utilities**: create a lightweight `renderHookWithClient` helper that wraps `QueryClientProvider` and supplies a mocked Supabase client per test.
- **Mock strategy**:
  - Mock `@/integrations/supabase/client` to control `.from().select()` chains and real-time subscription callbacks.
  - Mock `fetch` for `useCreateJob` + `useJobControl` runner interactions; assert fallback behavior when runner is unavailable.
- **Core scenarios**:
  - `useTools`: success parsing YAML, broken manifest fallback, category derivation, error propagation.
  - `useJobs`: polling interval logic (fast vs slow), log array normalization, subscription cleanup when auth changes.
  - `useCreateJob`: validation error surfaces, tool name mapping, optional runner notification (success + failure + background fallback).
  - `useJobControl`: pause/resume/kill prefer runner URL; ensure database fallback updates; surfacing errors.
  - `useJobLogsSSE`: connects when `jobId` + runner URL exist, parses mixed log formats, handles disconnect & cleanup.
- **Regression goals**: capture current query/mutation shapes to guard future refactors and ensure hooks stay “DB first” (no local hardcoding).

## Monitoring & Health Check Plan

- **Runner health**:
  - Expand `/health` to include Redis ping, Supabase key check, and Docker ping summary (`redis`, `supabase`, `docker`, `queueDepth`).
  - Add `/health/ready` (ensures queue + Docker accessible) and `/health/live` (process heartbeat only) for container orchestration readiness.
- **Frontend health widget**:
  - Small `useRunnerHealth` hook that polls runner `/health` every 30s; surface status in header banner + Settings page.
  - Provide toast/inline warning if runner becomes unreachable or reports degraded dependencies.
- **Supabase heartbeat**:
  - Optional lightweight RPC (or `select count(*) from tools limit 1`) invoked alongside runner health poll; log failures for operators.
- **Metrics hooks**:
  - Emit browser console warnings + telemetry event when health endpoint reports degraded service (feeds future monitoring).
  - Store latest health snapshot in Zustand store for reuse across pages.
- **Observability follow-up**: leave room for future Prometheus/exporters, but keep today’s scope to simple JSON health endpoints + UI indicator.

