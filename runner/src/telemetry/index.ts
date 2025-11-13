/**
 * @fileoverview Telemetry module exports
 * 
 * Central export point for telemetry parsing and ingestion functionality.
 * Provides a clean API for ingesting security telemetry from various sources.
 * 
 * @module telemetry
 */

// Type exports
export type {
  TelemetrySource,
  TelemetryEvent,
  SecurityAlert,
  AlertSeverity,
  ZeekLogType,
  PayloadTruncationConfig,
} from './types.js';

export type { AtomicRedTeamTestResult } from './parsers/atomic-red-team.js';

// Parser exports
export {
  parseZeekLog,
  parseSuricataAlert,
  extractAlertFromSuricataEvent,
  parseOsqueryResult,
  parseAtomicRedTeamResult,
  truncatePayload,
  sanitizePayload,
} from './parsers/index.js';

// Ingestion exports
export {
  ingestTelemetryEvent,
  ingestTelemetryEvents,
  ingestSecurityAlert,
} from './ingest.js';

