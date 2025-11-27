/**
 * Autopilot Module Schemas
 * 
 * Zod validation schemas for the Autopilot module.
 */

import { z } from 'zod';

/**
 * Schedule configuration schema
 */
export const scheduleConfigSchema = z.object({
  type: z.enum(['recurring', 'one-time']),
  cron: z.string().optional(),
  interval: z.enum(['daily', 'weekly', 'monthly']).optional(),
  nextRun: z.date().optional(),
  timezone: z.string().optional(),
}).refine(
  (data) => {
    if (data.type === 'recurring') {
      return !!(data.cron || data.interval);
    } else {
      return !!data.nextRun;
    }
  },
  {
    message: 'Recurring schedules must have cron or interval, one-time must have nextRun',
  }
);

/**
 * Scheduled job configuration schema
 */
export const scheduledJobConfigSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  tool: z.string().min(1),
  engagement_id: z.string().uuid(),
  parameters: z.record(z.unknown()),
  schedule: scheduleConfigSchema,
  enabled: z.boolean().default(true),
  created_by: z.string().uuid(),
});

/**
 * Event trigger condition schema
 */
export const eventTriggerConditionSchema = z.object({
  job_id: z.string().uuid().optional(),
  tool: z.string().optional(),
  severity: z.enum(['critical', 'high', 'medium', 'low']).optional(),
  finding_type: z.string().optional(),
  target: z.string().optional(),
}).passthrough(); // Allow additional fields

/**
 * Event trigger action schema
 */
export const eventTriggerActionSchema = z.object({
  type: z.enum(['run_job', 'send_alert', 'create_report']),
  config: z.record(z.unknown()),
});

/**
 * Event trigger configuration schema
 */
export const eventTriggerConfigSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  event_type: z.string().min(1),
  conditions: eventTriggerConditionSchema,
  actions: z.array(eventTriggerActionSchema).min(1),
  enabled: z.boolean().default(true),
  created_by: z.string().uuid(),
});

/**
 * Notification rule schema
 */
export const notificationRuleSchema = z.object({
  trigger: z.enum([
    'finding.critical',
    'finding.high',
    'job.failed',
    'job.completed',
    'schedule.completed',
  ]),
  conditions: z.record(z.unknown()).optional(),
});

/**
 * Notification configuration schema
 */
export const notificationConfigSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  channels: z.array(z.enum(['slack', 'teams', 'email'])).min(1),
  rules: z.array(notificationRuleSchema).min(1),
  recipients: z.array(z.string()).min(1),
  enabled: z.boolean().default(true),
  created_by: z.string().uuid(),
});

/**
 * Report configuration schema
 */
export const reportConfigSchema = z.object({
  type: z.enum(['summary', 'detailed', 'custom']),
  format: z.enum(['pdf', 'html', 'json']),
  period: z.enum(['daily', 'weekly', 'monthly', 'custom']),
  start_date: z.date().optional(),
  end_date: z.date().optional(),
  include_findings: z.boolean().default(true),
  include_artifacts: z.boolean().default(false),
  engagement_id: z.string().uuid().optional(),
}).refine(
  (data) => {
    if (data.period === 'custom') {
      return !!(data.start_date && data.end_date);
    }
    return true;
  },
  {
    message: 'Custom period requires start_date and end_date',
  }
);

/**
 * Resource limits schema
 */
export const resourceLimitsSchema = z.object({
  cpus: z.string().regex(/^\d+(\.\d+)?$/).optional(), // e.g., "0.5", "1", "2"
  memory: z.string().regex(/^\d+[kmg]?$/i).optional(), // e.g., "512m", "1g"
  timeout_seconds: z.number().int().positive().optional(),
  network_egress: z.boolean().optional(),
});

/**
 * Type exports for TypeScript inference
 */
export type ScheduleConfig = z.infer<typeof scheduleConfigSchema>;
export type ScheduledJobConfig = z.infer<typeof scheduledJobConfigSchema>;
export type EventTriggerCondition = z.infer<typeof eventTriggerConditionSchema>;
export type EventTriggerAction = z.infer<typeof eventTriggerActionSchema>;
export type EventTriggerConfig = z.infer<typeof eventTriggerConfigSchema>;
export type NotificationRule = z.infer<typeof notificationRuleSchema>;
export type NotificationConfig = z.infer<typeof notificationConfigSchema>;
export type ReportConfig = z.infer<typeof reportConfigSchema>;
export type ResourceLimits = z.infer<typeof resourceLimitsSchema>;
