/**
 * @fileoverview Utility functions for telemetry parsing
 * 
 * Provides common utilities used across telemetry parsers, including
 * payload sanitization and truncation to prevent security issues.
 * 
 * Security Considerations:
 * - Payload truncation prevents DoS attacks from oversized payloads
 * - Sanitization removes potentially dangerous content
 * 
 * @module telemetry/parsers/utils
 */

import { logger } from '../../logger.js';
import type { PayloadTruncationConfig } from '../types.js';

/**
 * Default configuration for payload truncation
 */
const DEFAULT_TRUNCATION_CONFIG: PayloadTruncationConfig = {
  maxSizeBytes: 10000, // 10KB default
  logTruncation: true,
};

/**
 * Truncates payload to prevent DoS attacks from oversized telemetry
 * 
 * Large payloads can cause performance issues and database problems.
 * This function truncates oversized payloads while preserving structure
 * as much as possible.
 * 
 * @param payload - Payload object to truncate
 * @param config - Truncation configuration (optional)
 * @returns Truncated payload that fits within size limits
 * 
 * @example
 * ```typescript
 * const largePayload = { data: 'x'.repeat(20000) };
 * const truncated = truncatePayload(largePayload, { maxSizeBytes: 1000 });
 * ```
 */
export function truncatePayload(
  payload: Record<string, unknown>,
  config: Partial<PayloadTruncationConfig> = {}
): Record<string, unknown> {
  const finalConfig = { ...DEFAULT_TRUNCATION_CONFIG, ...config };
  const jsonStr = JSON.stringify(payload);
  
  // If payload is within limits, return as-is
  if (jsonStr.length <= finalConfig.maxSizeBytes) {
    return payload;
  }

  // Log truncation event if configured
  if (finalConfig.logTruncation) {
    logger.warn('Telemetry payload exceeds size limit, truncating', {
      originalSize: jsonStr.length,
      maxSize: finalConfig.maxSizeBytes,
    });
  }

  // Truncate by limiting individual field sizes
  const truncated: Record<string, unknown> = {};
  const fields = Object.keys(payload);
  const maxFieldSize = Math.floor(finalConfig.maxSizeBytes / fields.length);

  for (const [key, value] of Object.entries(payload)) {
    const fieldJson = JSON.stringify({ [key]: value });
    
    if (fieldJson.length > maxFieldSize) {
      truncated[key] = '[TRUNCATED]';
    } else {
      truncated[key] = value;
    }
  }

  return truncated;
}

/**
 * Sanitizes payload data to remove potentially dangerous content
 * 
 * Removes or escapes content that could cause issues in database storage
 * or logging systems. This is a basic sanitization - more sophisticated
 * sanitization may be needed based on use case.
 * 
 * @param payload - Payload object to sanitize
 * @returns Sanitized payload with dangerous content removed/escaped
 */
export function sanitizePayload(
  payload: Record<string, unknown>
): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  
  for (const [key, value] of Object.entries(payload)) {
    // Sanitize key names (remove special characters)
    const sanitizedKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
    
    // Sanitize values based on type
    if (typeof value === 'string') {
      // Basic string sanitization - remove null bytes and control characters
      sanitized[sanitizedKey] = value.replace(/[\x00-\x1F\x7F]/g, '');
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      // Recursively sanitize nested objects
      sanitized[sanitizedKey] = sanitizePayload(value as Record<string, unknown>);
    } else {
      // For other types (numbers, arrays, etc.), use as-is
      sanitized[sanitizedKey] = value;
    }
  }
  
  return sanitized;
}

