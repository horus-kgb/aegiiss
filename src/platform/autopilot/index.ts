/**
 * AEGIS Autopilot Module
 * 
 * Scheduled, recurring, and event-driven execution of security jobs.
 * Fully isolated under /platform/autopilot namespace.
 */

// Check if Autopilot is enabled
const AUTOPILOT_ENABLED = import.meta.env.AUTOPILOT_ENABLED === 'true' || 
                          process.env.AUTOPILOT_ENABLED === 'true';

// Scheduler module
import * as schedulerModule from './scheduler';

// Executor module
import * as executorModule from './executor';

// Events module
import * as eventsModule from './events';

// Monitoring module
import * as monitoringModule from './monitoring';

// Notifications module
import * as notificationsModule from './notifications';

// Safety module
import * as safetyModule from './safety';

// Re-export types and schemas
export * from './types';
export * from './schemas';

/**
 * Autopilot API
 * 
 * All functions check if Autopilot is enabled before executing.
 */
export const autopilot = {
  /**
   * Check if Autopilot is enabled
   */
  get enabled(): boolean {
    return AUTOPILOT_ENABLED;
  },

  /**
   * Scheduler: Schedule, pause, resume, and manage recurring jobs
   */
  scheduler: AUTOPILOT_ENABLED ? schedulerModule : createDisabledModule('scheduler'),

  /**
   * Executor: Execute scheduled jobs in Docker containers
   */
  executor: AUTOPILOT_ENABLED ? executorModule : createDisabledModule('executor'),

  /**
   * Events: Event-driven job triggers
   */
  events: AUTOPILOT_ENABLED ? eventsModule : createDisabledModule('events'),

  /**
   * Monitoring: Real-time job monitoring via SSE/WebSocket
   */
  monitoring: AUTOPILOT_ENABLED ? monitoringModule : createDisabledModule('monitoring'),

  /**
   * Notifications: Alerts and reporting
   */
  notifications: AUTOPILOT_ENABLED ? notificationsModule : createDisabledModule('notifications'),

  /**
   * Safety: Scope validation, RBAC, lab mode, resource limits, audit logging
   */
  safety: AUTOPILOT_ENABLED ? safetyModule : createDisabledModule('safety'),
} as const;

/**
 * Create a disabled module that throws errors
 */
function createDisabledModule(moduleName: string): Record<string, () => never> {
  return new Proxy({}, {
    get() {
      throw new Error(
        `Autopilot module "${moduleName}" is disabled. ` +
        `Set AUTOPILOT_ENABLED=true to enable.`
      );
    },
  });
}

/**
 * Default export
 */
export default autopilot;
