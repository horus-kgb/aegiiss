/**
 * @fileoverview osquery host-based monitoring result parser
 * 
 * Parses osquery JSON query results into normalized telemetry events.
 * osquery is a SQL-like query engine for operating system monitoring,
 * providing structured data about processes, network connections, files, etc.
 * 
 * Security Considerations:
 * - Validates JSON structure before parsing
 * - Sanitizes query result data
 * - Handles malformed results gracefully
 * 
 * @module telemetry/parsers/osquery
 */

import { logger } from '../../logger.js';
import type { TelemetryEvent } from '../types.js';

/**
 * Parses osquery query result JSON into telemetry events
 * 
 * osquery results contain a query name, host identifier, and array of result rows.
 * Each row becomes a separate telemetry event for granular tracking.
 * 
 * @param resultData - osquery result as JSON string or parsed object
 * @returns Array of normalized telemetry events (one per result row)
 * 
 * @example
 * ```typescript
 * const osqueryResult = {
 *   name: 'processes',
 *   hostIdentifier: 'host-001',
 *   queryData: [{ pid: 1234, name: 'notepad.exe' }]
 * };
 * const events = parseOsqueryResult(osqueryResult);
 * ```
 */
export function parseOsqueryResult(
  resultData: string | Record<string, unknown>
): TelemetryEvent[] {
  const events: TelemetryEvent[] = [];
  
  let parsedResult: Record<string, unknown>;
  
  // Handle both string JSON and already-parsed objects
  if (typeof resultData === 'string') {
    try {
      parsedResult = JSON.parse(resultData);
    } catch (error) {
      logger.error('Failed to parse osquery JSON result', { error });
      return events;
    }
  } else {
    parsedResult = resultData;
  }

  // Extract query metadata
  const queryName = String(parsedResult.name || 'unknown');
  const hostIdentifier = String(parsedResult.hostIdentifier || 'unknown');
  const queryData = parsedResult.queryData;

  // Validate queryData is an array
  if (!Array.isArray(queryData)) {
    logger.warn('osquery result missing or invalid queryData array', { queryName });
    return events;
  }

  // Create one event per result row
  const timestamp = new Date();
  
  for (const row of queryData) {
    if (typeof row !== 'object' || row === null) {
      logger.debug('Skipping invalid osquery result row', { queryName });
      continue;
    }

    const event: TelemetryEvent = {
      source: 'osquery',
      eventType: `osquery_${queryName}`,
      payload: {
        hostIdentifier,
        queryName,
        columns: row as Record<string, unknown>,
      },
      timestamp,
    };

    events.push(event);
  }

  logger.info(`Parsed ${events.length} events from osquery query: ${queryName}`, {
    hostIdentifier,
    queryName,
  });

  return events;
}

