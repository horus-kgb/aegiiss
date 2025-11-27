/**
 * Autopilot Module Types
 * 
 * TypeScript type definitions for the Autopilot module.
 */

/**
 * Schedule configuration
 */
export interface ScheduleConfig {
  type: 'recurring' | 'one-time';
  cron?: string; // Cron expression (e.g., "0 9 * * 1" for Mondays at 9 AM)
  interval?: 'daily' | 'weekly' | 'monthly'; // For simple recurring schedules
  nextRun?: Date; // For one-time schedules
  timezone?: string; // IANA timezone (e.g., "America/New_York")
}

/**
 * Scheduled job configuration
 */
export interface ScheduledJobConfig {
  name: string;
  description?: string;
  tool: string;
  engagement_id: string;
  parameters: Record<string, unknown>;
  schedule: ScheduleConfig;
  enabled: boolean;
  created_by: string;
}

/**
 * Scheduled job (with database fields)
 */
export interface ScheduledJob extends ScheduledJobConfig {
  id: string;
  created_at: Date;
  updated_at: Date;
  last_run?: Date;
  next_run?: Date;
  run_count: number;
  success_count: number;
  failure_count: number;
}

/**
 * Event trigger condition
 */
export interface EventTriggerCondition {
  job_id?: string;
  tool?: string;
  severity?: 'critical' | 'high' | 'medium' | 'low';
  finding_type?: string;
  target?: string;
  [key: string]: unknown; // Allow custom conditions
}

/**
 * Event trigger action
 */
export interface EventTriggerAction {
  type: 'run_job' | 'send_alert' | 'create_report';
  config: Record<string, unknown>;
}

/**
 * Event trigger configuration
 */
export interface EventTriggerConfig {
  name: string;
  description?: string;
  event_type: string; // e.g., 'job.completed', 'finding.critical'
  conditions: EventTriggerCondition;
  actions: EventTriggerAction[];
  enabled: boolean;
  created_by: string;
}

/**
 * Event trigger (with database fields)
 */
export interface EventTrigger extends EventTriggerConfig {
  id: string;
  created_at: Date;
  updated_at: Date;
  trigger_count: number;
  last_triggered?: Date;
}

/**
 * Notification channel type
 */
export type NotificationChannel = 'slack' | 'teams' | 'email';

/**
 * Notification rule
 */
export interface NotificationRule {
  trigger: 'finding.critical' | 'finding.high' | 'job.failed' | 'job.completed' | 'schedule.completed';
  conditions?: Record<string, unknown>;
}

/**
 * Notification configuration
 */
export interface NotificationConfig {
  name: string;
  description?: string;
  channels: NotificationChannel[];
  rules: NotificationRule[];
  recipients: string[]; // Email addresses, Slack channels, Teams channels
  enabled: boolean;
  created_by: string;
}

/**
 * Notification config (with database fields)
 */
export interface NotificationConfigRecord extends NotificationConfig {
  id: string;
  created_at: Date;
  updated_at: Date;
  sent_count: number;
  last_sent?: Date;
}

/**
 * Job execution update (for monitoring)
 */
export interface JobExecutionUpdate {
  job_id: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  logs: string[];
  started_at?: Date;
  completed_at?: Date;
}

/**
 * Audit log entry
 */
export interface AutopilotAuditLog {
  id: string;
  action: string; // e.g., 'scheduler.schedule', 'events.createTrigger'
  user_id: string;
  resource_type: 'scheduled_job' | 'event_trigger' | 'notification_config';
  resource_id: string;
  details: Record<string, unknown>;
  signature: string; // HMAC signature
  created_at: Date;
}

/**
 * Report configuration
 */
export interface ReportConfig {
  type: 'summary' | 'detailed' | 'custom';
  format: 'pdf' | 'html' | 'json';
  period: 'daily' | 'weekly' | 'monthly' | 'custom';
  start_date?: Date;
  end_date?: Date;
  include_findings: boolean;
  include_artifacts: boolean;
  engagement_id?: string;
}

/**
 * Report result
 */
export interface ReportResult {
  id: string;
  type: string;
  format: string;
  storage_path: string;
  url?: string;
  generated_at: Date;
  size_bytes: number;
}

/**
 * Safety validation result
 */
export interface SafetyValidationResult {
  allowed: boolean;
  reason?: string;
  checks: {
    scope: boolean;
    rbac: boolean;
    lab_mode: boolean;
    resource_limits: boolean;
  };
}

/**
 * Resource limits configuration
 */
export interface ResourceLimits {
  cpus?: string; // e.g., "0.5", "1", "2"
  memory?: string; // e.g., "512m", "1g", "2g"
  timeout_seconds?: number;
  network_egress?: boolean;
}
