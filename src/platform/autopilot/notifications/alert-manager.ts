/**
 * Alert Manager
 * 
 * Manages alert configurations and dispatch.
 */

import type { NotificationConfig } from '../types';
import { slackChannel } from './channels/slack';
import { teamsChannel } from './channels/teams';
import { emailChannel } from './channels/email';

/**
 * Alert manager for notifications
 */
export class AlertManager {
  private configs: Map<string, NotificationConfig> = new Map();

  /**
   * Configure alerts
   */
  configure(config: NotificationConfig): void {
    this.configs.set(config.id, config);
  }

  /**
   * Send alert based on event
   */
  async sendAlert(
    eventType: string,
    eventData: Record<string, unknown>
  ): Promise<void> {
    // Find matching notification configs
    const matchingConfigs = Array.from(this.configs.values()).filter(
      config => config.enabled && this.matchesRule(config, eventType, eventData)
    );

    for (const config of matchingConfigs) {
      for (const channel of config.channels) {
        try {
          await this.sendViaChannel(channel, eventData, config);
        } catch (error) {
          console.error(`Failed to send alert via ${channel.type}:`, error);
        }
      }
    }
  }

  /**
   * Check if notification config matches event
   */
  private matchesRule(
    config: NotificationConfig,
    eventType: string,
    eventData: Record<string, unknown>
  ): boolean {
    return config.rules.some(rule => {
      if (rule.trigger === 'custom') {
        // Custom rule evaluation
        return this.evaluateCustomRule(rule.conditions || {}, eventData);
      }

      // Map event type to rule trigger
      const triggerMap: Record<string, string> = {
        'finding.critical': 'finding.critical',
        'finding.high': 'finding.high',
        'job.failed': 'job.failed',
        'schedule.completed': 'schedule.completed',
        'schedule.failed': 'schedule.failed',
      };

      if (triggerMap[eventType] !== rule.trigger) {
        return false;
      }

      // Check severity if specified
      if (rule.severity && eventData.severity !== rule.severity) {
        return false;
      }

      return true;
    });
  }

  /**
   * Evaluate custom rule conditions
   */
  private evaluateCustomRule(
    conditions: Record<string, unknown>,
    eventData: Record<string, unknown>
  ): boolean {
    for (const [key, value] of Object.entries(conditions)) {
      if (eventData[key] !== value) {
        return false;
      }
    }
    return true;
  }

  /**
   * Send alert via specific channel
   */
  private async sendViaChannel(
    channel: { type: string; config: Record<string, unknown> },
    eventData: Record<string, unknown>,
    config: NotificationConfig
  ): Promise<void> {
    const message = this.formatMessage(eventData);

    switch (channel.type) {
      case 'slack':
        await slackChannel.send(channel.config.webhook_url as string, message);
        break;
      case 'teams':
        await teamsChannel.send(channel.config.webhook_url as string, message);
        break;
      case 'email':
        await emailChannel.send({
          to: config.recipients,
          subject: this.formatSubject(eventData),
          body: message,
          smtp: channel.config,
        });
        break;
      default:
        throw new Error(`Unknown channel type: ${channel.type}`);
    }
  }

  /**
   * Format alert message
   */
  private formatMessage(eventData: Record<string, unknown>): string {
    if (eventData.finding) {
      const finding = eventData.finding as any;
      return `🚨 Critical Finding Detected\n\n` +
             `Title: ${finding.title}\n` +
             `Severity: ${finding.severity}\n` +
             `Description: ${finding.description}\n` +
             `Target: ${finding.target || 'N/A'}\n` +
             `Time: ${new Date().toISOString()}`;
    }

    if (eventData.job) {
      const job = eventData.job as any;
      return `📊 Job ${job.status}\n\n` +
             `Tool: ${job.tool}\n` +
             `Target: ${job.target}\n` +
             `Status: ${job.status}\n` +
             `Time: ${new Date().toISOString()}`;
    }

    return JSON.stringify(eventData, null, 2);
  }

  /**
   * Format email subject
   */
  private formatSubject(eventData: Record<string, unknown>): string {
    if (eventData.finding) {
      const finding = eventData.finding as any;
      return `[AEGIS] Critical Finding: ${finding.title}`;
    }

    if (eventData.job) {
      const job = eventData.job as any;
      return `[AEGIS] Job ${job.status}: ${job.tool}`;
    }

    return '[AEGIS] Alert Notification';
  }
}

