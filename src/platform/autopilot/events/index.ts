/**
 * Autopilot Events Module
 * 
 * Handles event-driven job triggers using the Platform Actions system.
 */

import { emit, on } from '../../actions/emitter';
import type { EventTrigger, EventTriggerConfig } from '../types';
import { eventTriggerConfigSchema } from '../schemas';

/**
 * In-memory registry of event triggers
 * In production, this would be backed by a database
 */
class EventTriggerRegistry {
  private triggers: Map<string, EventTrigger> = new Map();
  private handlers: Map<string, () => void> = new Map();

  /**
   * Register an event trigger
   */
  async register(config: EventTriggerConfig): Promise<EventTrigger> {
    const validated = eventTriggerConfigSchema.parse(config);

    const trigger: EventTrigger = {
      ...validated,
      id: crypto.randomUUID(),
      created_at: new Date(),
      updated_at: new Date(),
      trigger_count: 0,
    };

    this.triggers.set(trigger.id, trigger);

    // Subscribe to the event
    if (trigger.enabled) {
      const unsubscribe = on(trigger.event_type, async (data: unknown) => {
        if (await this.evaluateConditions(trigger, data)) {
          await this.executeActions(trigger);
          trigger.trigger_count++;
          trigger.last_triggered = new Date();
          this.triggers.set(trigger.id, trigger);
        }
      });

      this.handlers.set(trigger.id, unsubscribe);
    }

    return trigger;
  }

  /**
   * Get a trigger by ID
   */
  async get(triggerId: string): Promise<EventTrigger | null> {
    return this.triggers.get(triggerId) || null;
  }

  /**
   * List all triggers
   */
  async list(): Promise<EventTrigger[]> {
    return Array.from(this.triggers.values());
  }

  /**
   * Delete a trigger
   */
  async delete(triggerId: string): Promise<boolean> {
    const unsubscribe = this.handlers.get(triggerId);
    if (unsubscribe) {
      unsubscribe();
      this.handlers.delete(triggerId);
    }
    return this.triggers.delete(triggerId);
  }

  /**
   * Evaluate trigger conditions
   */
  private async evaluateConditions(
    trigger: EventTrigger,
    eventData: unknown
  ): Promise<boolean> {
    const data = eventData as Record<string, unknown>;
    const conditions = trigger.conditions;

    // Check job_id condition
    if (conditions.job_id && data.job_id !== conditions.job_id) {
      return false;
    }

    // Check tool condition
    if (conditions.tool && data.tool !== conditions.tool) {
      return false;
    }

    // Check severity condition
    if (conditions.severity && data.severity !== conditions.severity) {
      return false;
    }

    // Check finding_type condition
    if (conditions.finding_type && data.finding_type !== conditions.finding_type) {
      return false;
    }

    // Check target condition
    if (conditions.target && data.target !== conditions.target) {
      return false;
    }

    // All conditions met
    return true;
  }

  /**
   * Execute trigger actions
   */
  private async executeActions(trigger: EventTrigger): Promise<void> {
    for (const action of trigger.actions) {
      if (action.type === 'run_job') {
        // Execute a job
        // In production, this would call the executor module
        console.log(`[Autopilot] Executing job from trigger ${trigger.id}:`, action.config);
      } else if (action.type === 'send_alert') {
        // Send alert
        // In production, this would call the notifications module
        console.log(`[Autopilot] Sending alert from trigger ${trigger.id}:`, action.config);
      } else if (action.type === 'create_report') {
        // Create report
        // In production, this would call the reports module
        console.log(`[Autopilot] Creating report from trigger ${trigger.id}:`, action.config);
      }
    }
  }
}

const triggerRegistry = new EventTriggerRegistry();

/**
 * Create an event trigger
 */
export async function createTrigger(config: EventTriggerConfig): Promise<EventTrigger> {
  return triggerRegistry.register(config);
}

/**
 * Delete an event trigger
 */
export async function deleteTrigger(triggerId: string): Promise<boolean> {
  return triggerRegistry.delete(triggerId);
}

/**
 * List all event triggers
 */
export async function listTriggers(): Promise<EventTrigger[]> {
  return triggerRegistry.list();
}

/**
 * Get an event trigger by ID
 */
export async function getTrigger(triggerId: string): Promise<EventTrigger | null> {
  return triggerRegistry.get(triggerId);
}

/**
 * Emit an autopilot event
 * 
 * This integrates with the Platform Actions system.
 */
export function emitAutopilotEvent(eventType: string, data: unknown): void {
  emit(eventType, data);
}
