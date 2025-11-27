# AEGIS Autopilot Module - Architecture Plan

## Overview

The Autopilot module enables scheduled, recurring, and event-driven execution of security jobs. It is fully isolated under `/platform/autopilot` and integrates with existing systems without modifying them.

## Architecture

```
src/platform/autopilot/
├── README.md                    # Main documentation
├── index.ts                     # Public API exports
├── types.ts                     # TypeScript types
├── schemas.ts                   # Zod validation schemas
│
├── scheduler/                   # Job Scheduling
│   ├── index.ts
│   ├── bullmq-scheduler.ts      # BullMQ-based scheduler
│   ├── cron-parser.ts           # Cron expression parsing
│   └── job-registry.ts          # Scheduled job registry
│
├── executor/                    # Automated Tool Execution
│   ├── index.ts
│   ├── docker-executor.ts       # Docker container execution
│   ├── tool-runner.ts           # Tool execution orchestrator
│   └── output-parser.ts         # Parse tool outputs
│
├── events/                      # Event-Driven Actions
│   ├── index.ts
│   ├── trigger-engine.ts        # Event trigger system
│   ├── rule-engine.ts           # Conditional job triggers
│   └── event-handlers.ts        # Event handler registry
│
├── monitoring/                  # Real-Time Monitoring
│   ├── index.ts
│   ├── sse-stream.ts            # SSE stream for logs
│   ├── websocket-stream.ts      # WebSocket alternative
│   └── connection-manager.ts    # Connection state management
│
├── notifications/               # Notifications & Reporting
│   ├── index.ts
│   ├── alert-manager.ts         # Alert configuration & dispatch
│   ├── channels/                # Notification channels
│   │   ├── slack.ts
│   │   ├── teams.ts
│   │   └── email.ts
│   ├── reports/                 # Report generation
│   │   ├── summary-generator.ts
│   │   ├── pdf-generator.ts
│   │   └── html-generator.ts
│   └── templates/               # Notification templates
│
├── safety/                      # Safety & Compliance
│   ├── index.ts
│   ├── scope-validator.ts       # Pre-execution scope validation
│   ├── rbac-checker.ts          # RBAC permission checks
│   ├── lab-mode-guard.ts        # Lab mode enforcement
│   ├── resource-limits.ts       # Docker resource limits
│   └── audit-logger.ts          # HMAC-signed audit logs
│
└── dashboard/                   # Optional Developer Tools
    ├── index.ts
    ├── components/              # React components (if needed)
    └── hooks/                   # React hooks for dashboard
```

## Key Features

### 1. Job Scheduling

**Technology**: BullMQ (already in use) + cron expressions

**Features**:
- Recurring schedules: daily, weekly, monthly, custom cron
- One-time scheduled jobs
- Job dependencies (run Job B after Job A completes)
- Timezone support
- Job pause/resume/cancel

**Integration**:
- Uses existing BullMQ queue infrastructure
- Integrates with existing job execution system
- Respects existing RBAC and scope validation

### 2. Automated Tool Execution

**Technology**: Docker containers (existing system)

**Features**:
- Automatic tool execution based on schedule
- Parameter configuration per schedule
- Output parsing and structured findings
- Artifact storage in Supabase
- Error handling and retry logic

**Integration**:
- Uses existing `executeContainer` from runner
- Uses existing tool manifest system
- Uses existing artifact storage system

### 3. Event-Driven Actions

**Technology**: Platform Actions System (existing)

**Features**:
- Listen to job completion events
- Conditional triggers (e.g., "if Nuclei finds vulnerability, run SQLMap")
- Event chain support (Job A → Event → Job B → Event → Job C)
- Event logging to audit trail

**Integration**:
- Uses `platform.actions.emit()` and `platform.actions.on()`
- Events logged via `platform.actions.audit`
- No modification to existing event system

### 4. Real-Time Monitoring

**Technology**: SSE (existing) + WebSocket (optional)

**Features**:
- Live log streaming for scheduled jobs
- Progress updates in real-time
- Connection status indicators
- Auto-scroll logs
- Job status dashboard

**Integration**:
- Uses existing SSE infrastructure
- Extends existing `useJobLogsSSE` hook
- No modification to existing monitoring

### 5. Notifications & Reporting

**Technology**: Node.js + template engines

**Features**:
- Configurable alert channels (Slack, Teams, Email)
- Alert rules (critical findings, job failures, etc.)
- Daily/weekly summary reports
- PDF/HTML report generation
- Client-facing reports

**Integration**:
- Uses existing notification system (if any)
- Stores reports in Supabase Storage
- No modification to existing systems

### 6. Safety & Compliance

**Technology**: Existing security checks + new validators

**Features**:
- Pre-execution scope validation (uses existing checks)
- RBAC permission checks (uses existing permissions)
- Lab mode enforcement (uses existing lab mode)
- Docker resource limits (CPU/memory/network)
- HMAC-signed audit logs for all autopilot actions

**Integration**:
- Uses existing `security/checks.ts` for scope validation
- Uses `platform.permissions` for RBAC
- Uses existing lab mode system
- Extends existing audit logging

### 7. Optional Developer Tools

**Technology**: React components (optional, feature-flagged)

**Features**:
- Autopilot dashboard
- Scheduled jobs list
- Job execution history
- Event trigger visualization
- Configuration UI

**Integration**:
- Feature-flagged via `platform.devtools.featureFlags`
- Only enabled in development or when flag is set
- No modification to existing UI

## Data Models

### ScheduledJob Schema (Zod)

```typescript
{
  id: string;
  name: string;
  description?: string;
  tool: string;
  engagement_id: string;
  parameters: Record<string, unknown>;
  schedule: {
    type: 'recurring' | 'one-time';
    cron?: string;              // For recurring
    interval?: 'daily' | 'weekly' | 'monthly';
    nextRun?: Date;             // For one-time
    timezone?: string;
  };
  enabled: boolean;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}
```

### EventTrigger Schema (Zod)

```typescript
{
  id: string;
  name: string;
  event_type: string;           // e.g., 'job.completed', 'finding.critical'
  conditions: {
    job_id?: string;
    tool?: string;
    severity?: 'critical' | 'high' | 'medium' | 'low';
    // ... other conditions
  };
  actions: {
    type: 'run_job' | 'send_alert' | 'create_report';
    config: Record<string, unknown>;
  }[];
  enabled: boolean;
  created_by: string;
}
```

### NotificationConfig Schema (Zod)

```typescript
{
  id: string;
  name: string;
  channels: ('slack' | 'teams' | 'email')[];
  rules: {
    trigger: 'finding.critical' | 'job.failed' | 'schedule.completed';
    conditions?: Record<string, unknown>;
  }[];
  recipients: string[];
  enabled: boolean;
}
```

## Integration Points

### Existing Systems Used (No Modifications)

1. **BullMQ Queue** (`runner/src/worker.ts`)
   - Autopilot schedules jobs via existing queue
   - Uses existing job processing pipeline

2. **Docker Execution** (`runner/src/docker.ts`)
   - Uses existing `executeContainer` function
   - Respects existing resource limits

3. **Security Checks** (`runner/src/security/checks.ts`)
   - Uses existing scope validation
   - Uses existing security checks

4. **Platform Actions** (`src/platform/actions/`)
   - Emits events via `platform.actions.emit()`
   - Listens via `platform.actions.on()`
   - Logs via `platform.actions.audit`

5. **Platform Permissions** (`src/platform/permissions/`)
   - Checks permissions via `platform.permissions.guards`

6. **Supabase Storage**
   - Stores artifacts (existing system)
   - Stores reports (new, but uses existing storage)

## Safety Guarantees

✅ **Zero Breaking Changes**: No modifications to existing code
✅ **Fully Isolated**: All code under `/platform/autopilot`
✅ **Optional**: Can be enabled/disabled via feature flag
✅ **Backward Compatible**: Existing jobs continue to work
✅ **Audit Trail**: All actions logged with HMAC signatures
✅ **RBAC Compliant**: Respects existing permissions
✅ **Scope Validated**: Uses existing validation logic

## Database Tables (New)

### `autopilot_scheduled_jobs`
- Stores scheduled job configurations
- References existing `jobs` table for execution history

### `autopilot_event_triggers`
- Stores event-driven trigger rules
- References existing `jobs` and `findings` tables

### `autopilot_notification_configs`
- Stores notification channel configurations
- References existing `profiles` for recipients

### `autopilot_audit_logs`
- Stores HMAC-signed audit logs for all autopilot actions
- Separate from existing audit logs for isolation

## Configuration

### Environment Variables

```env
# Autopilot Feature Flag
AUTOPILOT_ENABLED=true

# Notification Channels
SLACK_WEBHOOK_URL=https://hooks.slack.com/...
TEAMS_WEBHOOK_URL=https://outlook.office.com/...
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...

# Report Storage
REPORT_STORAGE_BUCKET=autopilot-reports
```

## Usage Example

```typescript
import { autopilot } from '@/platform/autopilot';

// Schedule a recurring job
await autopilot.scheduler.schedule({
  name: 'Daily Nmap Scan',
  tool: 'nmap',
  engagement_id: '...',
  parameters: { target: '192.168.1.0/24' },
  schedule: {
    type: 'recurring',
    interval: 'daily',
    timezone: 'America/New_York',
  },
});

// Create event trigger
await autopilot.events.createTrigger({
  name: 'SQLMap on Vulnerability',
  event_type: 'finding.critical',
  conditions: { tool: 'nuclei' },
  actions: [{
    type: 'run_job',
    config: { tool: 'sqlmap', parameters: {...} },
  }],
});

// Configure notifications
await autopilot.notifications.configure({
  name: 'Critical Alerts',
  channels: ['slack', 'email'],
  rules: [{ trigger: 'finding.critical' }],
  recipients: ['admin@example.com'],
});
```

## Next Steps

1. **Review this architecture plan**
2. **Confirm file structure and approach**
3. **Generate implementation files**
4. **Create database migration scripts**
5. **Write comprehensive documentation**

---

**Ready to proceed?** Please confirm:
- ✅ Architecture approach
- ✅ File structure
- ✅ Integration points
- ✅ Safety guarantees

Once confirmed, I'll generate all implementation files.

