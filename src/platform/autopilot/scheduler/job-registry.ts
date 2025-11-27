/**
 * Scheduled Job Registry
 * 
 * Manages scheduled job configurations and their execution state.
 */

import type { ScheduledJob, ScheduledJobConfig } from '../types';
import { scheduledJobConfigSchema } from '../schemas';

/**
 * In-memory registry of scheduled jobs
 * In production, this would be backed by a database
 */
class ScheduledJobRegistry {
  private jobs: Map<string, ScheduledJob> = new Map();

  /**
   * Register a scheduled job
   */
  async register(config: ScheduledJobConfig): Promise<ScheduledJob> {
    // Validate config
    const validated = scheduledJobConfigSchema.parse(config);

    // Calculate next run time
    const nextRun = this.calculateNextRun(validated.schedule);

    const job: ScheduledJob = {
      ...validated,
      id: crypto.randomUUID(),
      created_at: new Date(),
      updated_at: new Date(),
      next_run: nextRun,
      run_count: 0,
      success_count: 0,
      failure_count: 0,
    };

    this.jobs.set(job.id, job);
    return job;
  }

  /**
   * Get a scheduled job by ID
   */
  async get(jobId: string): Promise<ScheduledJob | null> {
    return this.jobs.get(jobId) || null;
  }

  /**
   * List all scheduled jobs
   */
  async list(): Promise<ScheduledJob[]> {
    return Array.from(this.jobs.values());
  }

  /**
   * List enabled scheduled jobs
   */
  async listEnabled(): Promise<ScheduledJob[]> {
    return Array.from(this.jobs.values()).filter(job => job.enabled);
  }

  /**
   * Update a scheduled job
   */
  async update(jobId: string, updates: Partial<ScheduledJob>): Promise<ScheduledJob | null> {
    const job = this.jobs.get(jobId);
    if (!job) {
      return null;
    }

    const updated = {
      ...job,
      ...updates,
      updated_at: new Date(),
    };

    // Recalculate next run if schedule changed
    if (updates.schedule) {
      updated.next_run = this.calculateNextRun(updates.schedule);
    }

    this.jobs.set(jobId, updated);
    return updated;
  }

  /**
   * Delete a scheduled job
   */
  async delete(jobId: string): Promise<boolean> {
    return this.jobs.delete(jobId);
  }

  /**
   * Mark job as executed
   */
  async markExecuted(jobId: string, success: boolean): Promise<void> {
    const job = this.jobs.get(jobId);
    if (!job) {
      return;
    }

    job.run_count++;
    if (success) {
      job.success_count++;
    } else {
      job.failure_count++;
    }
    job.last_run = new Date();
    job.next_run = this.calculateNextRun(job.schedule);
    job.updated_at = new Date();

    this.jobs.set(jobId, job);
  }

  /**
   * Calculate next run time from schedule
   */
  private calculateNextRun(schedule: ScheduledJobConfig['schedule']): Date | undefined {
    if (schedule.type === 'one-time') {
      return schedule.nextRun;
    }

    // For recurring, calculate next execution
    // This is a simplified version - in production, use proper cron parsing
    const now = new Date();
    const next = new Date(now);

    if (schedule.cron) {
      // Use cron parser to calculate next run
      // For now, return a placeholder
      next.setHours(next.getHours() + 24); // Default to 24 hours
      return next;
    }

    if (schedule.interval === 'daily') {
      next.setDate(next.getDate() + 1);
      next.setHours(0, 0, 0, 0);
    } else if (schedule.interval === 'weekly') {
      const daysUntilMonday = (8 - next.getDay()) % 7 || 7;
      next.setDate(next.getDate() + daysUntilMonday);
      next.setHours(0, 0, 0, 0);
    } else if (schedule.interval === 'monthly') {
      next.setMonth(next.getMonth() + 1);
      next.setDate(1);
      next.setHours(0, 0, 0, 0);
    }

    return next;
  }
}

/**
 * Global registry instance
 */
export const jobRegistry = new ScheduledJobRegistry();
