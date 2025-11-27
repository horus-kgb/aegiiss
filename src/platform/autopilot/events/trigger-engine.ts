/**
 * Trigger Engine
 * 
 * Manages event-driven triggers and executes actions.
 * Integrates with Platform Actions system.
 */

import type { EventTrigger, TriggerAction, AutopilotContext } from '../types';
import { CreateEventTriggerSchema } from '../schemas';
import { ruleEngine } from './rule-engine';
import { eventHandlers } from './event-handlers';

// Import platform actions (existing system)
// import { platform } from '@/platform';

/**
 * Trigger engine for event-driven actions
 */
export class TriggerEngine {
  private triggers: Map<string, EventTrigger> = new Map();

  /**
   * Create a new event trigger
   */
  async createTrigger(config: {
    name: string;
    description?: string;
    event_type: string;
    conditions: Record<string, unknown>;
    actions: Array<{
      type: 'run_job' | 'send_alert' | 'create_report' | 'webhook';
      config: Record<string, unknown>;
      delay_seconds?: number;
    }>;
    enabled?: boolean;
    created_by: string;
  }): Promise<string> {
    // Validate input
    const validated = CreateEventTriggerSchema.parse({
      ...config,
      id: crypto.randomUUID(),
      created_at: new Date(),
      updated_at: new Date(),
      enabled: config.enabled ?? true,
      trigger_count: 0,
    });

    // Store trigger
    this.triggers.set(validated.id, validated);

    // Subscribe to event type via Platform Actions
    // This uses the existing platform.actions system without modifying it
    // platform.actions.on(config.event_type, (data) => {
    //   this.handleEvent(config.event_type, data, validated.id);
    // });

    // Emit audit event
    // platform.actions.emit('autopilot.trigger.created', { trigger_id: validated.id });

    return validated.id;
  }

  /**
   * Evaluate triggers for an event
   */
  async evaluateTriggers(eventType: string, eventData: Record<string, unknown>): Promise<void> {
    // Find all triggers for this event type
    const matchingTriggers = Array.from(this.triggers.values()).filter(
      trigger => trigger.enabled && trigger.event_type === eventType
    );

    for (const trigger of matchingTriggers) {
      // Check if conditions match
      const matches = await ruleEngine.evaluateConditions(trigger.conditions, eventData);
      
      if (matches) {
        // Execute actions
        await this.executeActions(trigger.actions, eventData, {
          trigger_id: trigger.id,
          user_id: eventData.user_id as string || 'system',
          engagement_id: eventData.engagement_id as string || '',
          timestamp: new Date(),
        });

        // Update trigger stats
        trigger.trigger_count = (trigger.trigger_count || 0) + 1;
        trigger.last_triggered = new Date();
      }
    }
  }

  /**
   * Handle an event (called by Platform Actions subscription)
   */
  private async handleEvent(
    eventType: string,
    eventData: unknown,
    triggerId: string
  ): Promise<void> {
    const trigger = this.triggers.get(triggerId);
    if (!trigger || !trigger.enabled) {
      return;
    }

    const data = eventData as Record<string, unknown>;
    
    // Evaluate conditions
    const matches = await ruleEngine.evaluateConditions(trigger.conditions, data);
    
    if (matches) {
      // Execute actions
      await this.executeActions(trigger.actions, data, {
        trigger_id: triggerId,
        user_id: data.user_id as string || 'system',
        engagement_id: data.engagement_id as string || '',
        timestamp: new Date(),
      });

      // Update stats
      trigger.trigger_count = (trigger.trigger_count || 0) + 1;
      trigger.last_triggered = new Date();
    }
  }

  /**
   * Execute trigger actions
   */
  private async executeActions(
    actions: TriggerAction[],
    eventData: Record<string, unknown>,
    context: AutopilotContext
  ): Promise<void> {
    for (const action of actions) {
      // Apply delay if specified
      if (action.delay_seconds && action.delay_seconds > 0) {
        await new Promise(resolve => setTimeout(resolve, action.delay_seconds * 1000));
      }

      // Execute action via handler
      await eventHandlers.execute(action, eventData, context);
    }
  }

  /**
   * Get trigger by ID
   */
  getTrigger(triggerId: string): EventTrigger | undefined {
    return this.triggers.get(triggerId);
  }

  /**
   * Get all triggers
   */
  getAllTriggers(): EventTrigger[] {
    return Array.from(this.triggers.values());
  }

  /**
   * Update trigger
   */
  async updateTrigger(triggerId: string, updates: Partial<EventTrigger>): Promise<void> {
    const existing = this.triggers.get(triggerId);
    if (!existing) {
      throw new Error(`Trigger not found: ${triggerId}`);
    }

    const updated: EventTrigger = {
      ...existing,
      ...updates,
      updated_at: new Date(),
    };

    this.triggers.set(triggerId, updated);
    
    // Emit audit event
    // platform.actions.emit('autopilot.trigger.updated', { trigger_id: triggerId });
  }

  /**
   * Delete trigger
   */
  async deleteTrigger(triggerId: string): Promise<void> {
    const trigger = this.triggers.get(triggerId);
    if (!trigger) {
      throw new Error(`Trigger not found: ${triggerId}`);
    }

    this.triggers.delete(triggerId);
    
    // Unsubscribe from event
    // platform.actions.off(trigger.event_type);
    
    // Emit audit event
    // platform.actions.emit('autopilot.trigger.deleted', { trigger_id: triggerId });
  }
}

