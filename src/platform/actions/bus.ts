/**
 * Internal Event Bus
 * 
 * Cross-layer event bus for platform internal communication.
 */

import { emitter } from './emitter';

/**
 * Internal event bus instance
 */
export const bus = emitter;

/**
 * Publish event to internal bus
 */
export function publish(event: string, data?: unknown): void {
  bus.emit(`internal.${event}`, data);
}

/**
 * Subscribe to internal bus events
 */
export function subscribe(
  event: string,
  handler: (data: unknown) => void | Promise<void>
): () => void {
  return bus.on(`internal.${event}`, handler);
}

/**
 * Common internal events
 */
export const InternalEvents = {
  // Auth events
  USER_AUTHENTICATED: 'user.authenticated',
  USER_LOGGED_OUT: 'user.logged_out',
  SESSION_EXPIRED: 'session.expired',

  // User events
  PROFILE_UPDATED: 'user.profile.updated',
  PREFERENCES_UPDATED: 'user.preferences.updated',

  // Job events
  JOB_CREATED: 'job.created',
  JOB_STARTED: 'job.started',
  JOB_COMPLETED: 'job.completed',
  JOB_FAILED: 'job.failed',

  // Finding events
  FINDING_DETECTED: 'finding.detected',
  FINDING_UPDATED: 'finding.updated',

  // Permission events
  PERMISSION_CHECKED: 'permission.checked',
  ACCESS_DENIED: 'access.denied',
} as const;

/**
 * Export internal bus
 */
export const internalBus = {
  publish,
  subscribe,
  events: InternalEvents,
};

