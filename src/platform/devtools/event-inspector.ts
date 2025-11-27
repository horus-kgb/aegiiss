/**
 * Event Inspector
 * 
 * Inspect platform events (development only).
 */

import { emitter } from '../actions/emitter';

interface EventLog {
  event: string;
  data: unknown;
  timestamp: number;
  handlers: number;
}

const eventLogs: EventLog[] = [];
const maxLogs = 200;

/**
 * Inspect event
 */
export function inspect(event: string, data?: unknown): void {
  if (!import.meta.env.DEV) {
    return;
  }

  const handlerCount = emitter.listenerCount(event);
  const log: EventLog = {
    event,
    data,
    timestamp: Date.now(),
    handlers: handlerCount,
  };

  eventLogs.push(log);
  if (eventLogs.length > maxLogs) {
    eventLogs.shift();
  }

  console.log(`[Event Inspector] ${event}:`, {
    data,
    handlers: handlerCount,
  });
}

/**
 * Get all event logs
 */
export function getAllLogs(): EventLog[] {
  return [...eventLogs];
}

/**
 * Get logs for event
 */
export function getLogsForEvent(event: string): EventLog[] {
  return eventLogs.filter((log) => log.event === event);
}

/**
 * Get recent logs
 */
export function getRecentLogs(limit: number = 50): EventLog[] {
  return eventLogs.slice(-limit);
}

/**
 * Clear event logs
 */
export function clearLogs(): void {
  eventLogs.length = 0;
}

/**
 * Export event inspector
 */
export const events = {
  inspect,
  getAll: getAllLogs,
  getForEvent: getLogsForEvent,
  getRecent: getRecentLogs,
  clear: clearLogs,
};

