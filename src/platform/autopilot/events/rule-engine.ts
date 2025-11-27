/**
 * Rule Engine
 * 
 * Evaluates conditions for event triggers.
 */

import type { TriggerCondition } from '../types';

/**
 * Rule engine for evaluating trigger conditions
 */
export class RuleEngine {
  /**
   * Evaluate conditions against event data
   */
  async evaluateConditions(
    conditions: TriggerCondition,
    eventData: Record<string, unknown>
  ): Promise<boolean> {
    // Check each condition
    for (const [key, value] of Object.entries(conditions)) {
      if (key === 'severity') {
        // Special handling for severity
        const eventSeverity = eventData.severity as string;
        if (value && eventSeverity !== value) {
          return false;
        }
      } else if (key === 'status') {
        // Special handling for status
        const eventStatus = eventData.status as string;
        if (value && eventStatus !== value) {
          return false;
        }
      } else if (key === 'tool') {
        // Special handling for tool
        const eventTool = eventData.tool as string || (eventData as any).tool_name;
        if (value && eventTool !== value) {
          return false;
        }
      } else if (key === 'job_id') {
        // Special handling for job_id
        const eventJobId = eventData.job_id as string || (eventData as any).id;
        if (value && eventJobId !== value) {
          return false;
        }
      } else {
        // Generic comparison
        if (value !== undefined && eventData[key] !== value) {
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Evaluate complex conditions (with AND/OR logic)
   */
  async evaluateComplexConditions(
    conditions: {
      and?: TriggerCondition[];
      or?: TriggerCondition[];
      not?: TriggerCondition;
    },
    eventData: Record<string, unknown>
  ): Promise<boolean> {
    if (conditions.and) {
      // All conditions must match
      for (const condition of conditions.and) {
        const matches = await this.evaluateConditions(condition, eventData);
        if (!matches) {
          return false;
        }
      }
      return true;
    }

    if (conditions.or) {
      // At least one condition must match
      for (const condition of conditions.or) {
        const matches = await this.evaluateConditions(condition, eventData);
        if (matches) {
          return true;
        }
      }
      return false;
    }

    if (conditions.not) {
      // Condition must NOT match
      const matches = await this.evaluateConditions(conditions.not, eventData);
      return !matches;
    }

    return false;
  }
}

