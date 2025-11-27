/**
 * Autopilot Scheduler Module
 * 
 * Handles scheduled, recurring, and one-time job execution.
 */

import { jobRegistry } from './job-registry';
import { scheduleJobWithBullMQ, unscheduleJobFromBullMQ, pauseJobInBullMQ, resumeJobInBullMQ } from './bullmq-scheduler';
import { intervalToCron, isValidCron, getNextCronExecution } from './cron-parser';
import type { ScheduledJob, ScheduledJobConfig } from '../types';
import { scheduledJobConfigSchema } from '../schemas';

/**
 * Schedule a new job
 */
export async function schedule(config: ScheduledJobConfig): Promise<ScheduledJob> {
  // Validate configuration
  const validated = scheduledJobConfigSchema.parse(config);

  // Register in internal registry
  const job = await jobRegistry.register(validated);

  // Calculate delay or repeat pattern
  let delay: number | undefined;
  let repeat: { pattern: string; tz?: string } | undefined;

  if (validated.schedule.type === 'one-time') {
    if (!validated.schedule.nextRun) {
      throw new Error('One-time schedule requires nextRun date');
    }
    delay = validated.schedule.nextRun.getTime() - Date.now();
    if (delay < 0) {
      throw new Error('nextRun must be in the future');
    }
  } else {
    // Recurring schedule
    if (validated.schedule.cron) {
      if (!isValidCron(validated.schedule.cron)) {
        throw new Error(`Invalid cron expression: ${validated.schedule.cron}`);
      }
      repeat = {
        pattern: validated.schedule.cron,
        tz: validated.schedule.timezone,
      };
    } else if (validated.schedule.interval) {
      // Convert interval to cron
      const cron = intervalToCron(validated.schedule.interval);
      repeat = {
        pattern: cron,
        tz: validated.schedule.timezone,
      };
    } else {
      throw new Error('Recurring schedule must have cron or interval');
    }
  }

  // Schedule with BullMQ (if enabled)
  if (validated.enabled) {
    // Generate a job ID for execution
    const executionJobId = crypto.randomUUID();
    
    // Extract target from parameters (tool-specific)
    const target = String(validated.parameters.target || validated.parameters.domain || validated.parameters.url || '');

    await scheduleJobWithBullMQ({
      jobId: executionJobId,
      tool: validated.tool,
      engagementId: validated.engagement_id,
      target,
      parameters: validated.parameters,
      delay,
      repeat,
    });
  }

  return job;
}

/**
 * Remove a scheduled job
 */
export async function unschedule(jobId: string): Promise<boolean> {
  const job = await jobRegistry.get(jobId);
  if (!job) {
    return false;
  }

  // Remove from BullMQ (if scheduled)
  // In production, would track BullMQ job ID
  // await unscheduleJobFromBullMQ(job.bullmqJobId);

  // Remove from registry
  return jobRegistry.delete(jobId);
}

/**
 * Pause a scheduled job
 */
export async function pause(jobId: string): Promise<boolean> {
  const job = await jobRegistry.get(jobId);
  if (!job) {
    return false;
  }

  // Pause in BullMQ
  // await pauseJobInBullMQ(job.bullmqJobId);

  // Update registry
  await jobRegistry.update(jobId, { enabled: false });
  return true;
}

/**
 * Resume a paused scheduled job
 */
export async function resume(jobId: string): Promise<boolean> {
  const job = await jobRegistry.get(jobId);
  if (!job) {
    return false;
  }

  // Resume in BullMQ
  // await resumeJobInBullMQ(job.bullmqJobId);

  // Recalculate next run and update registry
  const nextRun = job.schedule.type === 'one-time' 
    ? job.schedule.nextRun 
    : getNextCronExecution(
        job.schedule.cron || intervalToCron(job.schedule.interval!),
        job.schedule.timezone
      );

  await jobRegistry.update(jobId, { 
    enabled: true,
    next_run: nextRun,
  });
  return true;
}

/**
 * List all scheduled jobs
 */
export async function list(): Promise<ScheduledJob[]> {
  return jobRegistry.list();
}

/**
 * Get a scheduled job by ID
 */
export async function get(jobId: string): Promise<ScheduledJob | null> {
  return jobRegistry.get(jobId);
}

/**
 * Get jobs that should run now
 */
export async function getJobsDueNow(): Promise<ScheduledJob[]> {
  const jobs = await jobRegistry.listEnabled();
  const now = new Date();
  
  return jobs.filter(job => {
    if (!job.next_run) {
      return false;
    }
    return job.next_run <= now;
  });
}
