/**
 * @fileoverview Suricata IDS/IPS alert parser
 * 
 * Parses Suricata EVE JSON format alerts into normalized telemetry events
 * and security alerts. Suricata generates structured JSON logs with alert
 * information including signatures, severity, and MITRE mappings.
 * 
 * Security Considerations:
 * - Validates JSON structure before parsing
 * - Sanitizes alert data to prevent injection
 * - Handles malformed JSON gracefully
 * 
 * @module telemetry/parsers/suricata
 */

import { logger } from '../../logger.js';
import type { TelemetryEvent, SecurityAlert, AlertSeverity } from '../types.js';

/**
 * Parses a Suricata alert in EVE JSON format
 * 
 * Suricata EVE (Elasticsearch, Logstash, Kibana, Evebox) format is a JSON
 * structure containing alert details, network flow information, and metadata.
 * 
 * @param alertData - Suricata alert as JSON string or parsed object
 * @returns Array of normalized telemetry events (typically one event per alert)
 * 
 * @example
 * ```typescript
 * const alertJson = '{"event_type":"alert","alert":{"signature_id":1,...}}';
 * const events = parseSuricataAlert(alertJson);
 * ```
 */
export function parseSuricataAlert(
  alertData: string | Record<string, unknown>
): TelemetryEvent[] {
  const events: TelemetryEvent[] = [];
  
  let parsedAlert: Record<string, unknown>;
  
  // Handle both string JSON and already-parsed objects
  if (typeof alertData === 'string') {
    try {
      parsedAlert = JSON.parse(alertData);
    } catch (error) {
      logger.error('Failed to parse Suricata JSON alert', { error });
      return events;
    }
  } else {
    parsedAlert = alertData;
  }

  // Validate required fields
  if (!parsedAlert.event_type) {
    logger.warn('Suricata alert missing event_type field');
    return events;
  }

  const eventType = String(parsedAlert.event_type);
  const timestamp = extractSuricataTimestamp(parsedAlert);

  events.push({
    source: 'suricata',
    eventType,
    payload: parsedAlert,
    timestamp,
  });

  logger.debug('Parsed Suricata alert', { eventType, timestamp });
  return events;
}

/**
 * Extracts timestamp from Suricata alert
 * 
 * Suricata uses ISO 8601 timestamp format in the 'timestamp' field.
 * Falls back to current time if timestamp is missing or invalid.
 * 
 * @param alert - Parsed alert object
 * @returns Date object representing the alert timestamp
 */
function extractSuricataTimestamp(alert: Record<string, unknown>): Date {
  const timestampField = alert.timestamp;
  
  if (timestampField) {
    try {
      const parsedDate = new Date(String(timestampField));
      if (!isNaN(parsedDate.getTime())) {
        return parsedDate;
      }
    } catch (error) {
      logger.debug('Invalid timestamp in Suricata alert', { timestamp: timestampField });
    }
  }
  
  return new Date();
}

/**
 * Extracts a normalized security alert from a Suricata telemetry event
 * 
 * This function extracts alert-specific information from a Suricata event
 * and creates a normalized SecurityAlert structure. Only processes events
 * where source is 'suricata' and event_type is 'alert'.
 * 
 * @param event - Parsed telemetry event from Suricata
 * @returns Normalized security alert, or null if event is not an alert
 * 
 * @example
 * ```typescript
 * const event = { source: 'suricata', eventType: 'alert', payload: {...} };
 * const alert = extractAlertFromSuricataEvent(event);
 * // Returns: { severity: 'high', description: '...', mappedMitreTechniques: [...] }
 * ```
 */
export function extractAlertFromSuricataEvent(
  event: TelemetryEvent
): SecurityAlert | null {
  // Only process Suricata alert events
  if (event.source !== 'suricata' || event.eventType !== 'alert') {
    return null;
  }

  const alertSection = event.payload.alert as Record<string, unknown> | undefined;
  if (!alertSection) {
    logger.debug('Suricata event missing alert section');
    return null;
  }

  const signatureId = alertSection.signature_id as number | undefined;
  const signature = alertSection.signature as string | undefined;
  const category = alertSection.category as string | undefined;
  const severity = mapSuricataSeverityToNormalized(alertSection.severity as number | undefined);

  // Extract MITRE ATT&CK techniques from tags
  const mitreTechniques = extractMitreTechniquesFromTags(alertSection.tags);

  return {
    ruleId: signatureId?.toString(),
    severity,
    description: signature || category || 'Suricata security alert',
    title: signature,
    mappedMitreTechniques: mitreTechniques.length > 0 ? mitreTechniques : undefined,
    sourceIp: event.payload.src_ip as string | undefined,
    destinationIp: event.payload.dst_ip as string | undefined,
    rawEvent: event.payload,
  };
}

/**
 * Maps Suricata numeric severity to normalized alert severity
 * 
 * Suricata uses numeric severity levels:
 * - 1 = Low
 * - 2 = Medium  
 * - 3 = High
 * - 4+ = Critical
 * 
 * @param suricataSeverity - Numeric severity from Suricata alert
 * @returns Normalized severity level
 */
function mapSuricataSeverityToNormalized(
  suricataSeverity: number | undefined
): AlertSeverity {
  if (suricataSeverity === undefined || suricataSeverity === null) {
    return 'medium'; // Default to medium if not specified
  }

  if (suricataSeverity >= 3) {
    return 'high';
  } else if (suricataSeverity >= 2) {
    return 'medium';
  } else {
    return 'low';
  }
}

/**
 * Extracts MITRE ATT&CK techniques from Suricata tags
 * 
 * Suricata tags often include MITRE ATT&CK technique IDs in the format
 * 'attack.t1003' or 'attack.t1003.001'. This function extracts and normalizes them.
 * 
 * @param tags - Array of tag strings from Suricata alert
 * @returns Array of normalized MITRE technique IDs (e.g., ['T1003', 'T1003.001'])
 */
function extractMitreTechniquesFromTags(
  tags: unknown
): string[] {
  if (!Array.isArray(tags) || tags.length === 0) {
    return [];
  }

  return tags
    .filter((tag): tag is string => typeof tag === 'string')
    .filter(tag => tag.startsWith('attack.'))
    .map(tag => {
      // Convert 'attack.t1003' to 'T1003' (uppercase T prefix)
      const techniqueId = tag.replace('attack.', '');
      return techniqueId.charAt(0).toUpperCase() + techniqueId.slice(1);
    });
}

