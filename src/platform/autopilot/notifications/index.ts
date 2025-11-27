/**
 * Autopilot Notifications Module
 * 
 * Handles alerts and reporting via multiple channels.
 */

import { sendSlackNotification } from './channels/slack';
import { sendTeamsNotification } from './channels/teams';
import { sendEmailNotification } from './channels/email';
import type { NotificationConfig, NotificationConfigRecord, NotificationChannel } from '../types';
import { notificationConfigSchema } from '../schemas';

/**
 * In-memory registry of notification configs
 * In production, this would be backed by a database
 */
class NotificationRegistry {
  private configs: Map<string, NotificationConfigRecord> = new Map();

  async register(config: NotificationConfig): Promise<NotificationConfigRecord> {
    const validated = notificationConfigSchema.parse(config);

    const record: NotificationConfigRecord = {
      ...validated,
      id: crypto.randomUUID(),
      created_at: new Date(),
      updated_at: new Date(),
      sent_count: 0,
    };

    this.configs.set(record.id, record);
    return record;
  }

  async get(id: string): Promise<NotificationConfigRecord | null> {
    return this.configs.get(id) || null;
  }

  async list(): Promise<NotificationConfigRecord[]> {
    return Array.from(this.configs.values());
  }

  async delete(id: string): Promise<boolean> {
    return this.configs.delete(id);
  }
}

const notificationRegistry = new NotificationRegistry();

/**
 * Configure notifications
 */
export async function configure(config: NotificationConfig): Promise<NotificationConfigRecord> {
  return notificationRegistry.register(config);
}

/**
 * Send notification based on trigger
 */
export async function sendNotification(
  trigger: 'finding.critical' | 'finding.high' | 'job.failed' | 'job.completed' | 'schedule.completed',
  data: Record<string, unknown>
): Promise<void> {
  const configs = await notificationRegistry.list();
  const matchingConfigs = configs.filter(config => 
    config.enabled && 
    config.rules.some(rule => rule.trigger === trigger)
  );

  for (const config of matchingConfigs) {
    for (const channel of config.channels) {
      await sendToChannel(channel, config, trigger, data);
    }

    // Update sent count
    const record = await notificationRegistry.get(config.id);
    if (record) {
      record.sent_count++;
      record.last_sent = new Date();
    }
  }
}

/**
 * Send notification to a specific channel
 */
async function sendToChannel(
  channel: NotificationChannel,
  config: NotificationConfigRecord,
  trigger: string,
  data: Record<string, unknown>
): Promise<void> {
  const message = formatMessage(trigger, data);

  switch (channel) {
    case 'slack':
      await sendSlackNotification(
        {
          webhook_url: process.env.SLACK_WEBHOOK_URL || '',
        },
        message.text,
        message.attachments
      );
      break;

    case 'teams':
      await sendTeamsNotification(
        {
          webhook_url: process.env.TEAMS_WEBHOOK_URL || '',
        },
        message.title,
        message.text,
        message.facts
      );
      break;

    case 'email':
      for (const recipient of config.recipients) {
        await sendEmailNotification(
          {
            smtp_host: process.env.SMTP_HOST || '',
            smtp_port: parseInt(process.env.SMTP_PORT || '587'),
            smtp_user: process.env.SMTP_USER || '',
            smtp_pass: process.env.SMTP_PASS || '',
            smtp_from: process.env.SMTP_FROM || '',
          },
          recipient,
          message.title,
          message.html || message.text
        );
      }
      break;
  }
}

/**
 * Format message based on trigger type
 */
function formatMessage(trigger: string, data: Record<string, unknown>): {
  title: string;
  text: string;
  html?: string;
  attachments?: Array<{
    color?: string;
    title?: string;
    text?: string;
    fields?: Array<{ title: string; value: string; short?: boolean }>;
  }>;
  facts?: Array<{ name: string; value: string }>;
} {
  if (trigger.startsWith('finding.')) {
    const severity = trigger.split('.')[1];
    return {
      title: `${severity.toUpperCase()} Severity Finding Detected`,
      text: `A ${severity} severity finding was detected in ${data.tool} scan on ${data.target}`,
      attachments: [{
        color: severity === 'critical' ? 'danger' : 'warning',
        title: String(data.title || 'Finding'),
        text: String(data.description || ''),
        fields: [
          { title: 'Tool', value: String(data.tool || ''), short: true },
          { title: 'Target', value: String(data.target || ''), short: true },
          { title: 'Severity', value: severity.toUpperCase(), short: true },
        ],
      }],
      facts: [
        { name: 'Tool', value: String(data.tool || '') },
        { name: 'Target', value: String(data.target || '') },
        { name: 'Severity', value: severity.toUpperCase() },
      ],
    };
  }

  if (trigger === 'job.failed') {
    return {
      title: 'Job Execution Failed',
      text: `Job "${data.job_name}" failed: ${data.error || 'Unknown error'}`,
    };
  }

  if (trigger === 'job.completed') {
    return {
      title: 'Job Completed Successfully',
      text: `Job "${data.job_name}" completed successfully`,
    };
  }

  if (trigger === 'schedule.completed') {
    return {
      title: 'Scheduled Job Completed',
      text: `Scheduled job "${data.schedule_name}" completed`,
    };
  }

  return {
    title: 'Autopilot Notification',
    text: JSON.stringify(data),
  };
}

/**
 * List all notification configs
 */
export async function listConfigs(): Promise<NotificationConfigRecord[]> {
  return notificationRegistry.list();
}

/**
 * Test a notification channel
 */
export async function testChannel(
  channelId: string,
  message: string
): Promise<boolean> {
  const config = await notificationRegistry.get(channelId);
  if (!config) {
    return false;
  }

  return sendToChannel(config.channels[0], config, 'test', { message });
}
