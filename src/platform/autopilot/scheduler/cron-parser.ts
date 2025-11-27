/**
 * Cron Expression Parser
 * 
 * Utilities for parsing and validating cron expressions.
 */

/**
 * Parse a cron expression and return next execution time
 * 
 * @param cronExpression - Cron expression (e.g., "0 9 * * 1")
 * @param timezone - IANA timezone string (optional)
 * @returns Next execution date
 */
export function getNextCronExecution(
  cronExpression: string,
  timezone?: string
): Date {
  // Simple cron parser (supports: minute hour day month dayOfWeek)
  // For production, consider using a library like 'node-cron' or 'cron-parser'
  const parts = cronExpression.trim().split(/\s+/);
  
  if (parts.length !== 5) {
    throw new Error(`Invalid cron expression: ${cronExpression}. Expected 5 parts.`);
  }

  const [minute, hour, day, month, dayOfWeek] = parts;
  const now = new Date();
  const next = new Date(now);

  // Simple implementation - for production, use a proper cron library
  // This is a placeholder that calculates next execution
  if (minute !== '*') {
    const m = parseInt(minute, 10);
    if (!isNaN(m)) {
      next.setMinutes(m);
      if (next <= now) {
        next.setHours(next.getHours() + 1);
      }
    }
  }

  if (hour !== '*') {
    const h = parseInt(hour, 10);
    if (!isNaN(h)) {
      next.setHours(h);
      if (next <= now) {
        next.setDate(next.getDate() + 1);
      }
    }
  }

  // For production, implement full cron parsing
  // This is a simplified version
  return next;
}

/**
 * Convert interval to cron expression
 * 
 * @param interval - 'daily' | 'weekly' | 'monthly'
 * @param hour - Hour of day (0-23)
 * @param minute - Minute of hour (0-59)
 * @returns Cron expression
 */
export function intervalToCron(
  interval: 'daily' | 'weekly' | 'monthly',
  hour: number = 0,
  minute: number = 0
): string {
  switch (interval) {
    case 'daily':
      return `${minute} ${hour} * * *`;
    case 'weekly':
      return `${minute} ${hour} * * 1`; // Every Monday
    case 'monthly':
      return `${minute} ${hour} 1 * *`; // First day of month
    default:
      throw new Error(`Unknown interval: ${interval}`);
  }
}

/**
 * Validate cron expression format
 * 
 * @param cronExpression - Cron expression to validate
 * @returns true if valid
 */
export function isValidCron(cronExpression: string): boolean {
  const parts = cronExpression.trim().split(/\s+/);
  if (parts.length !== 5) {
    return false;
  }

  // Basic validation - check each part
  const validators = [
    /^(\*|[0-5]?\d)$/, // minute: 0-59 or *
    /^(\*|[01]?\d|2[0-3])$/, // hour: 0-23 or *
    /^(\*|[12]?\d|3[01])$/, // day: 1-31 or *
    /^(\*|[1-9]|1[0-2])$/, // month: 1-12 or *
    /^(\*|[0-6])$/, // dayOfWeek: 0-6 (Sunday-Saturday) or *
  ];

  return parts.every((part, index) => validators[index].test(part));
}
