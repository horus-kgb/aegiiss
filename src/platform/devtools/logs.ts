/**
 * Development Logs
 * 
 * Development logging utilities (development only).
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  data?: unknown;
  timestamp: number;
}

const logEntries: LogEntry[] = [];
const maxEntries = 500;

/**
 * Log development message
 */
export function log(
  level: LogLevel,
  message: string,
  data?: unknown
): void {
  if (!import.meta.env.DEV) {
    return;
  }

  const entry: LogEntry = {
    level,
    message,
    data,
    timestamp: Date.now(),
  };

  logEntries.push(entry);
  if (logEntries.length > maxEntries) {
    logEntries.shift();
  }

  const consoleMethod = console[level] || console.log;
  consoleMethod(`[Platform Dev] ${message}`, data || '');
}

/**
 * Debug log
 */
export function debug(message: string, data?: unknown): void {
  log('debug', message, data);
}

/**
 * Info log
 */
export function info(message: string, data?: unknown): void {
  log('info', message, data);
}

/**
 * Warn log
 */
export function warn(message: string, data?: unknown): void {
  log('warn', message, data);
}

/**
 * Error log
 */
export function error(message: string, data?: unknown): void {
  log('error', message, data);
}

/**
 * Get all logs
 */
export function getAllLogs(): LogEntry[] {
  return [...logEntries];
}

/**
 * Get logs by level
 */
export function getLogsByLevel(level: LogLevel): LogEntry[] {
  return logEntries.filter((entry) => entry.level === level);
}

/**
 * Clear logs
 */
export function clearLogs(): void {
  logEntries.length = 0;
}

/**
 * Export development logs
 */
export const logs = {
  log,
  debug,
  info,
  warn,
  error,
  getAll: getAllLogs,
  getByLevel: getLogsByLevel,
  clear: clearLogs,
};

