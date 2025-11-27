# Autopilot Scheduler Module

## Overview

The Scheduler module handles recurring and one-time scheduled job execution using BullMQ and cron expressions.

## Features

- Recurring schedules (daily, weekly, monthly, custom cron)
- One-time scheduled jobs
- Job pause/resume/cancel
- Timezone support
- Automatic job execution via existing BullMQ queue

## Usage

```typescript
import { autopilot } from '@/platform/autopilot';

// Schedule a daily job
const job = await autopilot.scheduler.schedule({
  name: 'Daily Scan',
  tool: 'nmap',
  engagement_id: '...',
  parameters: { target: '192.168.1.0/24' },
  schedule: {
    type: 'recurring',
    interval: 'daily',
  },
});

// Pause a job
await autopilot.scheduler.pause(job.id);

// Resume a job
await autopilot.scheduler.resume(job.id);

// Remove a job
await autopilot.scheduler.unschedule(job.id);
```

## Implementation

Uses BullMQ's built-in scheduling capabilities with cron support. Jobs are added to the existing `aegis-jobs` queue with scheduled execution times.

