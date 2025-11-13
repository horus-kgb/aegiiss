/**
 * Structured logging for Tool Runner
 * Uses Winston for production-quality logging with context
 */

import winston from 'winston';
import { getLogLevel } from './config.js';

// Create Winston logger instance
export const logger = winston.createLogger({
  level: getLogLevel(),
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'aegis-tool-runner' },
  transports: [
    // Console output with colorized format for development
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ level, message, timestamp, ...meta }) => {
          const metaStr = Object.keys(meta).length ? JSON.stringify(meta, null, 2) : '';
          return `${timestamp} [${level}]: ${message} ${metaStr}`;
        })
      ),
    }),
  ],
});

// Helper functions for common log contexts
export const logJob = (jobId: string, message: string, level: 'info' | 'warn' | 'error' = 'info', meta?: Record<string, unknown>) => {
  logger[level](message, { jobId, ...meta });
};

export const logContainer = (containerId: string, message: string, meta?: Record<string, unknown>) => {
  logger.info(message, { containerId, ...meta });
};

