/**
 * @fileoverview Telemetry ingestion service
 * 
 * Handles ingestion of parsed telemetry events into the Supabase database.
 * Provides batch processing capabilities and error handling for reliable
 * telemetry storage.
 * 
 * Security Considerations:
 * - All data is validated before database insertion
 * - RLS policies enforced via Supabase client
 * - Rate limiting prevents database overload
 * - Payload truncation prevents DoS attacks
 * 
 * @module telemetry/ingest
 */

import { supabase } from '../supabase.js';
import { logger } from '../logger.js';
import type { TelemetryEvent, SecurityAlert } from './types.js';
import { truncatePayload } from './parsers/utils.js';

/**
 * Configuration for batch ingestion
 */
interface IngestionConfig {
  /** Maximum events to process in a single batch */
  batchSize: number;
  
  /** Organization ID to associate events with */
  organizationId?: string;
  
  /** Engagement ID to associate events with */
  engagementId?: string;
  
  /** Job ID to associate events with */
  jobId?: string;
}

/**
 * Default batch size for telemetry ingestion
 */
const DEFAULT_BATCH_SIZE = 100;

/**
 * Ingests a single telemetry event into the database
 * 
 * Stores the event in the telemetry_events table with proper metadata
 * linking. Automatically truncates oversized payloads for safety.
 * 
 * @param event - Parsed telemetry event to ingest
 * @param config - Ingestion configuration with organization/engagement/job IDs
 * @returns UUID of the inserted telemetry event record
 * 
 * @throws {Error} If database insertion fails
 * 
 * @example
 * ```typescript
 * const event = { source: 'zeek', eventType: 'network_connection', ... };
 * const id = await ingestTelemetryEvent(event, { engagementId: 'uuid-here' });
 * ```
 */
export async function ingestTelemetryEvent(
  event: TelemetryEvent,
  config: Partial<IngestionConfig> = {}
): Promise<string> {
  try {
    // Truncate payload to prevent DoS attacks
    const safePayload = truncatePayload(event.payload);

    // Prepare database record
    const record = {
      org_id: config.organizationId || null,
      engagement_id: config.engagementId || null,
      job_id: config.jobId || null,
      source: event.source,
      event_type: event.eventType,
      payload: safePayload,
      timestamp: event.timestamp.toISOString(),
    };

    // Insert into database
    const { data, error } = await supabase
      .from('telemetry_events')
      .insert(record)
      .select('id')
      .single();

    if (error) {
      throw new Error(`Failed to insert telemetry event: ${error.message}`);
    }

    logger.debug('Ingested telemetry event', {
      eventId: data.id,
      source: event.source,
      eventType: event.eventType,
      engagementId: config.engagementId,
    });

    return data.id;
  } catch (error) {
    logger.error('Telemetry event ingestion failed', {
      error: error instanceof Error ? error.message : String(error),
      source: event.source,
      eventType: event.eventType,
    });
    throw error;
  }
}

/**
 * Ingests multiple telemetry events in batches
 * 
 * Processes events in batches to avoid overwhelming the database.
 * Provides better performance and error handling for bulk operations.
 * 
 * @param events - Array of parsed telemetry events to ingest
 * @param config - Ingestion configuration
 * @returns Array of UUIDs for successfully inserted events
 * 
 * @example
 * ```typescript
 * const events = [event1, event2, event3];
 * const ids = await ingestTelemetryEvents(events, { engagementId: 'uuid' });
 * ```
 */
export async function ingestTelemetryEvents(
  events: TelemetryEvent[],
  config: Partial<IngestionConfig> = {}
): Promise<string[]> {
  const insertedIds: string[] = [];
  const batchSize = config.batchSize || DEFAULT_BATCH_SIZE;
  
  if (events.length === 0) {
    logger.debug('No events to ingest');
    return insertedIds;
  }

  // Process events in batches
  const totalBatches = Math.ceil(events.length / batchSize);
  logger.info(`Ingesting ${events.length} telemetry events in ${totalBatches} batch(es)`, {
    batchSize,
    engagementId: config.engagementId,
  });

  for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
    const batchStart = batchIndex * batchSize;
    const batchEnd = Math.min(batchStart + batchSize, events.length);
    const batch = events.slice(batchStart, batchEnd);

    try {
      // Prepare batch records
      const records = batch.map(event => ({
        org_id: config.organizationId || null,
        engagement_id: config.engagementId || null,
        job_id: config.jobId || null,
        source: event.source,
        event_type: event.eventType,
        payload: truncatePayload(event.payload),
        timestamp: event.timestamp.toISOString(),
      }));

      // Insert batch
      const { data, error } = await supabase
        .from('telemetry_events')
        .insert(records)
        .select('id');

      if (error) {
        throw new Error(`Batch insertion failed: ${error.message}`);
      }

      const batchIds = data?.map(row => row.id) || [];
      insertedIds.push(...batchIds);

      logger.debug(`Ingested batch ${batchIndex + 1}/${totalBatches}`, {
        batchSize: batch.length,
        inserted: batchIds.length,
      });
    } catch (error) {
      logger.error(`Failed to ingest batch ${batchIndex + 1}`, {
        error: error instanceof Error ? error.message : String(error),
        batchStart,
        batchEnd,
      });
      
      // Continue with next batch even if one fails
      // In production, you might want to retry or queue failed batches
    }
  }

  logger.info(`Completed ingestion: ${insertedIds.length}/${events.length} events inserted`);
  return insertedIds;
}

/**
 * Ingests a normalized security alert into the database
 * 
 * Stores the alert in the normalized_alerts table, linked to the
 * originating telemetry event. Alerts are used for detection validation
 * and security monitoring.
 * 
 * @param alert - Normalized security alert to ingest
 * @param telemetryEventId - ID of the telemetry event that generated this alert
 * @returns UUID of the inserted alert record
 * 
 * @throws {Error} If database insertion fails
 * 
 * @example
 * ```typescript
 * const alert = { severity: 'high', description: 'Malware detected', ... };
 * const alertId = await ingestSecurityAlert(alert, telemetryEventId);
 * ```
 */
export async function ingestSecurityAlert(
  alert: SecurityAlert,
  telemetryEventId: string
): Promise<string> {
  try {
    const record = {
      telemetry_id: telemetryEventId,
      rule_id: alert.ruleId || null,
      severity: alert.severity,
      description: alert.description,
      title: alert.title || null,
      mapped_mitre: alert.mappedMitreTechniques || [],
      mapped_cwe: alert.mappedCweIdentifiers || [],
      source_ip: alert.sourceIp || null,
      dest_ip: alert.destinationIp || null,
      source_port: alert.sourcePort || null,
      dest_port: alert.destinationPort || null,
      hostname: alert.hostname || null,
      user: alert.user || null,
      process_name: alert.processName || null,
      raw_event: alert.rawEvent || {},
    };

    const { data, error } = await supabase
      .from('normalized_alerts')
      .insert(record)
      .select('id')
      .single();

    if (error) {
      throw new Error(`Failed to insert security alert: ${error.message}`);
    }

    logger.debug('Ingested security alert', {
      alertId: data.id,
      severity: alert.severity,
      ruleId: alert.ruleId,
      telemetryEventId,
    });

    return data.id;
  } catch (error) {
    logger.error('Security alert ingestion failed', {
      error: error instanceof Error ? error.message : String(error),
      severity: alert.severity,
      telemetryEventId,
    });
    throw error;
  }
}
