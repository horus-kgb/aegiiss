/**
 * Event Handlers
 * 
 * Executes actions triggered by events.
 */

import type { TriggerAction, AutopilotContext } from '../types';
import { toolRunner } from '../executor';
// import { notifications } from '../notifications';
// import { reports } from '../notifications/reports';

/**
 * Event action handlers
 */
export class EventHandlers {
  /**
   * Execute an action
   */
  async execute(
    action: TriggerAction,
    eventData: Record<string, unknown>,
    context: AutopilotContext
  ): Promise<void> {
    switch (action.type) {
      case 'run_job':
        await this.handleRunJob(action, eventData, context);
        break;
      case 'send_alert':
        await this.handleSendAlert(action, eventData, context);
        break;
      case 'create_report':
        await this.handleCreateReport(action, eventData, context);
        break;
      case 'webhook':
        await this.handleWebhook(action, eventData, context);
        break;
      default:
        throw new Error(`Unknown action type: ${(action as any).type}`);
    }
  }

  /**
   * Handle run_job action
   */
  private async handleRunJob(
    action: TriggerAction,
    eventData: Record<string, unknown>,
    context: AutopilotContext
  ): Promise<void> {
    const tool = action.config.tool as string;
    const parameters = (action.config.parameters || {}) as Record<string, unknown>;
    const engagementId = (action.config.engagement_id || context.engagement_id) as string;

    if (!tool) {
      throw new Error('Tool is required for run_job action');
    }

    // Use tool runner to execute job
    await toolRunner.execute({
      tool,
      engagement_id: engagementId,
      parameters,
      trigger_id: context.trigger_id,
      user_id: context.user_id,
    });

    // Emit audit event
    // platform.actions.emit('autopilot.action.executed', {
    //   action_type: 'run_job',
    //   tool,
    //   context,
    // });
  }

  /**
   * Handle send_alert action
   */
  private async handleSendAlert(
    action: TriggerAction,
    eventData: Record<string, unknown>,
    context: AutopilotContext
  ): Promise<void> {
    const channel = action.config.alert_channel as string;
    
    // This would use the notifications module
    // await notifications.send({
    //   channel,
    //   message: this.formatAlertMessage(eventData),
    //   severity: eventData.severity as string,
    // });

    // Emit audit event
    // platform.actions.emit('autopilot.action.executed', {
    //   action_type: 'send_alert',
    //   channel,
    //   context,
    // });
  }

  /**
   * Handle create_report action
   */
  private async handleCreateReport(
    action: TriggerAction,
    eventData: Record<string, unknown>,
    context: AutopilotContext
  ): Promise<void> {
    const format = (action.config.report_format || 'pdf') as 'pdf' | 'html' | 'json';
    
    // This would use the reports module
    // await reports.generate({
    //   format,
    //   engagement_id: context.engagement_id,
    //   date_range: {
    //     start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
    //     end: new Date(),
    //   },
    // });

    // Emit audit event
    // platform.actions.emit('autopilot.action.executed', {
    //   action_type: 'create_report',
    //   format,
    //   context,
    // });
  }

  /**
   * Handle webhook action
   */
  private async handleWebhook(
    action: TriggerAction,
    eventData: Record<string, unknown>,
    context: AutopilotContext
  ): Promise<void> {
    const webhookUrl = action.config.webhook_url as string;
    
    if (!webhookUrl) {
      throw new Error('Webhook URL is required for webhook action');
    }

    // Send webhook
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          event: eventData,
          context,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`Webhook failed: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Webhook error:', error);
      throw error;
    }

    // Emit audit event
    // platform.actions.emit('autopilot.action.executed', {
    //   action_type: 'webhook',
    //   webhook_url: webhookUrl,
    //   context,
    // });
  }

  /**
   * Format alert message from event data
   */
  private formatAlertMessage(eventData: Record<string, unknown>): string {
    // Format a human-readable alert message
    if (eventData.finding) {
      const finding = eventData.finding as any;
      return `Critical Finding: ${finding.title} - ${finding.description}`;
    }
    
    if (eventData.job) {
      const job = eventData.job as any;
      return `Job ${job.status}: ${job.tool} on ${job.target}`;
    }

    return JSON.stringify(eventData);
  }
}

