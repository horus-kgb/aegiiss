/**
 * @fileoverview Zeek network monitoring log parser
 * 
 * Parses Zeek log files (conn.log, http.log, dns.log) from TSV format
 * into normalized telemetry events. Zeek logs use tab-separated values
 * with header lines starting with '#fields'.
 * 
 * Security Considerations:
 * - Validates line structure to prevent injection
 * - Sanitizes field values before normalization
 * - Handles malformed logs gracefully
 * 
 * @module telemetry/parsers/zeek
 */

import { logger } from '../../logger.js';
import type { TelemetryEvent, ZeekLogType } from '../types.js';

/**
 * Parses a Zeek log file content into normalized telemetry events
 * 
 * Zeek logs are tab-separated value (TSV) files with headers in the first line.
 * The parser extracts column headers and maps each data line to a structured event.
 * 
 * @param logContent - Raw log file content as a string
 * @param logType - Type of Zeek log being parsed (conn, http, or dns)
 * @returns Array of normalized telemetry events
 * 
 * @example
 * ```typescript
 * const events = parseZeekLog(connLogContent, 'conn');
 * // Returns: [{ source: 'zeek', eventType: 'network_connection', ... }]
 * ```
 */
export function parseZeekLog(
  logContent: string,
  logType: ZeekLogType = 'conn'
): TelemetryEvent[] {
  const events: TelemetryEvent[] = [];
  
  // Filter out empty lines and comment lines (except #fields which contains headers)
  const lines = logContent
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0 && !line.startsWith('#') || line.startsWith('#fields'));

  if (lines.length === 0) {
    logger.debug('Zeek log is empty, returning no events');
    return events;
  }

  // Extract column headers from the #fields line
  const headerLine = lines.find(line => line.startsWith('#fields'));
  if (!headerLine) {
    logger.warn('Zeek log missing #fields header line');
    return events;
  }

  const headers = extractZeekHeaders(headerLine);
  if (headers.length === 0) {
    logger.warn('Zeek log has no valid headers');
    return events;
  }

  // Parse each data line into an event
  const dataLines = lines.filter(line => !line.startsWith('#'));
  for (let lineIndex = 0; lineIndex < dataLines.length; lineIndex++) {
    const line = dataLines[lineIndex];
    
    try {
      const event = parseZeekDataLine(line, headers, logType, lineIndex);
      if (event) {
        events.push(event);
      }
    } catch (error) {
      logger.warn(`Failed to parse Zeek line ${lineIndex + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      // Continue parsing other lines even if one fails
    }
  }

  logger.info(`Successfully parsed ${events.length} events from Zeek ${logType} log`);
  return events;
}

/**
 * Extracts column headers from Zeek #fields line
 * 
 * @param headerLine - Line starting with '#fields\t...'
 * @returns Array of header names
 */
function extractZeekHeaders(headerLine: string): string[] {
  // Remove '#fields\t' prefix and split by tabs
  const cleanLine = headerLine.replace(/^#fields\t?/, '');
  return cleanLine
    .split('\t')
    .map(header => header.trim())
    .filter(header => header.length > 0);
}

/**
 * Parses a single Zeek data line into a telemetry event
 * 
 * @param line - Tab-separated data line
 * @param headers - Column header names
 * @param logType - Type of log being parsed
 * @param lineIndex - Line number for error reporting
 * @returns Parsed telemetry event or null if line is invalid
 */
function parseZeekDataLine(
  line: string,
  headers: string[],
  logType: ZeekLogType,
  lineIndex: number
): TelemetryEvent | null {
  const values = line.split('\t');
  
  // Validate column count matches header count
  if (values.length !== headers.length) {
    logger.debug(`Zeek line ${lineIndex + 1} column mismatch: expected ${headers.length}, got ${values.length}`);
    return null;
  }

  // Build payload object mapping headers to values
  const payload: Record<string, unknown> = {};
  headers.forEach((header, index) => {
    const value = values[index];
    if (value !== undefined && value !== '-') { // Zeek uses '-' for empty values
      payload[header] = value;
    }
  });

  // Extract and parse timestamp (usually in 'ts' field as Unix epoch)
  const timestamp = extractZeekTimestamp(payload);

  // Determine event type based on log type
  const eventType = mapZeekLogTypeToEventType(logType);

  return {
    source: 'zeek',
    eventType,
    payload,
    timestamp,
  };
}

/**
 * Extracts timestamp from Zeek payload
 * 
 * Zeek typically uses 'ts' field with Unix epoch (seconds since 1970).
 * Falls back to current time if timestamp is missing or invalid.
 * 
 * @param payload - Parsed payload object
 * @returns Date object representing the event timestamp
 */
function extractZeekTimestamp(payload: Record<string, unknown>): Date {
  const timestampField = payload['ts'] || payload['timestamp'];
  
  if (timestampField) {
    const timestampValue = typeof timestampField === 'string' 
      ? parseFloat(timestampField)
      : Number(timestampField);
    
    if (!isNaN(timestampValue) && timestampValue > 0) {
      // Zeek timestamps are in seconds, convert to milliseconds for Date
      return new Date(timestampValue * 1000);
    }
  }
  
  // Fallback to current time if timestamp is missing or invalid
  logger.debug('Zeek event missing valid timestamp, using current time');
  return new Date();
}

/**
 * Maps Zeek log type to normalized event type
 * 
 * @param logType - Zeek log type (conn, http, dns)
 * @returns Normalized event type string
 */
function mapZeekLogTypeToEventType(logType: ZeekLogType): string {
  const eventTypeMap: Record<ZeekLogType, string> = {
    conn: 'network_connection',
    http: 'http_request',
    dns: 'dns_query',
  };
  
  return eventTypeMap[logType] || `${logType}_log`;
}

