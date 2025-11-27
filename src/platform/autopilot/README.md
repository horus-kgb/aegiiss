# AEGIS Autopilot Module

## Overview

The Autopilot module enables scheduled, recurring, and event-driven execution of security jobs. It provides enterprise-grade automation for security operations while maintaining full safety, compliance, and auditability.

## Features

- ✅ **Job Scheduling**: Recurring and one-time scheduled jobs with cron support
- ✅ **Automated Execution**: Automatic tool execution in Docker containers
- ✅ **Event-Driven Actions**: Conditional job triggers based on events
- ✅ **Real-Time Monitoring**: SSE/WebSocket streams for live updates
- ✅ **Notifications**: Slack, Teams, Email alerts + PDF/HTML reports
- ✅ **Safety & Compliance**: Scope validation, RBAC, lab mode, resource limits, audit logs

## Installation

The Autopilot module is part of the AEGIS Platform Core Layer. No additional installation required.

## Configuration

### Environment Variables

```env
# Enable Autopilot (default: false)
AUTOPILOT_ENABLED=true

# Notification Channels
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
TEAMS_WEBHOOK_URL=https://outlook.office.com/webhook/...
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=noreply@example.com
SMTP_PASS=...
SMTP_FROM=AEGIS Autopilot <noreply@example.com>

# Report Storage
REPORT_STORAGE_BUCKET=autopilot-reports
```

### Database Setup

Run the migration scripts in `supabase/migrations/` to create required tables:

- `autopilot_scheduled_jobs`
- `autopilot_event_triggers`
- `autopilot_notification_configs`
- `autopilot_audit_logs`

## Usage

### Basic Scheduling

```typescript
import { autopilot } from '@/platform/autopilot';

// Schedule a daily Nmap scan
const job = await autopilot.scheduler.schedule({
  name: 'Daily Network Scan',
  tool: 'nmap',
  engagement_id: 'engagement-uuid',
  parameters: {
    target: '192.168.1.0/24',
    scan_type: 'syn',
  },
  schedule: {
    type: 'recurring',
    interval: 'daily',
    timezone: 'America/New_York',
  },
  enabled: true,
});
```

### Cron-Based Scheduling

```typescript
// Run every Monday at 9 AM
await autopilot.scheduler.schedule({
  name: 'Weekly Security Scan',
  tool: 'nuclei',
  engagement_id: 'engagement-uuid',
  parameters: { target: 'example.com' },
  schedule: {
    type: 'recurring',
    cron: '0 9 * * 1', // Every Monday at 9 AM
    timezone: 'UTC',
  },
});
```

### Event-Driven Triggers

```typescript
// Run SQLMap when Nuclei finds a critical vulnerability
await autopilot.events.createTrigger({
  name: 'SQLMap on Critical Finding',
  event_type: 'finding.critical',
  conditions: {
    tool: 'nuclei',
    severity: 'critical',
  },
  actions: [{
    type: 'run_job',
    config: {
      tool: 'sqlmap',
      engagement_id: 'engagement-uuid',
      parameters: {
        url: '{{finding.url}}',
      },
    },
  }],
  enabled: true,
});
```

### Notifications

```typescript
// Configure Slack alerts for critical findings
await autopilot.notifications.configure({
  name: 'Critical Finding Alerts',
  channels: ['slack'],
  rules: [{
    trigger: 'finding.critical',
  }],
  recipients: ['#security-alerts'],
  enabled: true,
});
```

### Monitoring

```typescript
// Subscribe to real-time job updates
const unsubscribe = autopilot.monitoring.subscribe('job-id', (update) => {
  console.log('Progress:', update.progress);
  console.log('Status:', update.status);
  console.log('Logs:', update.logs);
});

// Unsubscribe when done
unsubscribe();
```

## Safety Features

### Scope Validation

All scheduled jobs automatically validate targets against engagement scope before execution.

### RBAC Enforcement

Only users with appropriate permissions can:
- Create scheduled jobs
- Configure event triggers
- Set up notifications
- View autopilot dashboard

### Lab Mode Protection

Destructive tools require lab mode to be enabled, even in scheduled jobs.

### Resource Limits

All Docker containers respect configured resource limits (CPU, memory, network).

### Audit Logging

All autopilot actions are logged with HMAC signatures for compliance:

```typescript
// All actions automatically logged
await autopilot.scheduler.schedule(...); // Logged
await autopilot.events.createTrigger(...); // Logged
await autopilot.notifications.configure(...); // Logged
```

## API Reference

### Scheduler

- `schedule(config)` - Schedule a new job
- `unschedule(jobId)` - Remove a scheduled job
- `pause(jobId)` - Pause a scheduled job
- `resume(jobId)` - Resume a paused job
- `list()` - List all scheduled jobs
- `get(jobId)` - Get scheduled job details

### Events

- `createTrigger(config)` - Create event-driven trigger
- `deleteTrigger(triggerId)` - Delete a trigger
- `listTriggers()` - List all triggers
- `getTrigger(triggerId)` - Get trigger details

### Notifications

- `configure(config)` - Configure notification channel
- `test(channelId, message)` - Test notification channel
- `listConfigs()` - List all notification configs

### Monitoring

- `subscribe(jobId, callback)` - Subscribe to job updates
- `getStatus(jobId)` - Get current job status
- `getLogs(jobId)` - Get job logs

### Safety

- `validateScope(target, engagementId)` - Validate target against scope
- `checkPermissions(userId, action)` - Check RBAC permissions
- `checkLabMode(tool, userId)` - Check lab mode requirement

## Dashboard

The optional Autopilot dashboard provides a UI for managing scheduled jobs, viewing execution history, and configuring triggers. It's feature-flagged and can be enabled via:

```typescript
// Enable dashboard in development
if (import.meta.env.DEV) {
  platform.devtools.featureFlags.enable('autopilot-dashboard');
}
```

## Best Practices

1. **Start Small**: Begin with non-destructive tools (Nmap, Nuclei)
2. **Test Triggers**: Test event triggers in a lab environment first
3. **Monitor Resources**: Watch Docker resource usage for scheduled jobs
4. **Review Logs**: Regularly review audit logs for compliance
5. **Scope Validation**: Always ensure targets are within engagement scope
6. **Notification Limits**: Configure notification rate limits to avoid spam

## Troubleshooting

### Jobs Not Executing

- Check `AUTOPILOT_ENABLED` environment variable
- Verify BullMQ worker is running
- Check job `enabled` status
- Review audit logs for errors

### Events Not Triggering

- Verify event type matches trigger conditions
- Check trigger `enabled` status
- Review event logs in audit trail
- Ensure event emitter is active

### Notifications Not Sending

- Verify webhook URLs are correct
- Check SMTP credentials
- Review notification config `enabled` status
- Check rate limits

## Support

For issues or questions, refer to:
- Main Platform README: `/platform/README.md`
- Architecture Plan: `/AUTOPILOT_ARCHITECTURE.md`
- Individual module READMEs in subdirectories

