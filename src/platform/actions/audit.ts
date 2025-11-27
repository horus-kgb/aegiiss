/**
 * Audit Logger
 * 
 * Comprehensive audit trail for all platform actions.
 */

import { adapters } from '../db/adapters';
import type { PlatformEvent } from '../db/schemas';

export interface AuditLog {
  userId: string;
  action: string;
  resourceType?: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  timestamp: number;
}

const auditLogs: AuditLog[] = [];

/**
 * Log an audit event
 */
export async function log(auditLog: Omit<AuditLog, 'timestamp'>): Promise<void> {
  const logEntry: AuditLog = {
    ...auditLog,
    timestamp: Date.now(),
  };

  auditLogs.push(logEntry);

  // Also store in events adapter
  await adapters.events.create({
    type: `audit.${auditLog.action}`,
    userId: auditLog.userId,
    resourceId: auditLog.resourceId,
    resourceType: auditLog.resourceType,
    payload: {
      action: auditLog.action,
      metadata: auditLog.metadata,
    },
  });
}

/**
 * Get audit logs
 */
export async function getLogs(
  filters?: {
    userId?: string;
    action?: string;
    resourceType?: string;
    resourceId?: string;
    startTime?: number;
    endTime?: number;
  }
): Promise<AuditLog[]> {
  let logs = [...auditLogs];

  if (filters) {
    if (filters.userId) {
      logs = logs.filter((log) => log.userId === filters.userId);
    }
    if (filters.action) {
      logs = logs.filter((log) => log.action === filters.action);
    }
    if (filters.resourceType) {
      logs = logs.filter((log) => log.resourceType === filters.resourceType);
    }
    if (filters.resourceId) {
      logs = logs.filter((log) => log.resourceId === filters.resourceId);
    }
    if (filters.startTime) {
      logs = logs.filter((log) => log.timestamp >= filters.startTime!);
    }
    if (filters.endTime) {
      logs = logs.filter((log) => log.timestamp <= filters.endTime!);
    }
  }

  return logs.sort((a, b) => b.timestamp - a.timestamp);
}

/**
 * Get audit logs for a user
 */
export async function getLogsForUser(userId: string): Promise<AuditLog[]> {
  return getLogs({ userId });
}

/**
 * Get audit logs for a resource
 */
export async function getLogsForResource(
  resourceType: string,
  resourceId: string
): Promise<AuditLog[]> {
  return getLogs({ resourceType, resourceId });
}

/**
 * Export audit logger
 */
export const audit = {
  log,
  getLogs,
  getLogsForUser,
  getLogsForResource,
};

