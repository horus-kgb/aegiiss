/**
 * @fileoverview Telemetry parser module exports
 * 
 * Central export point for all telemetry parsers. Each parser handles
 * a specific telemetry source format and converts it to the normalized
 * TelemetryEvent structure.
 * 
 * @module telemetry/parsers
 */

export { parseZeekLog } from './zeek.js';
export type { ZeekLogType } from '../types.js';

export { 
  parseSuricataAlert, 
  extractAlertFromSuricataEvent 
} from './suricata.js';

export { parseOsqueryResult } from './osquery.js';

export { 
  parseAtomicRedTeamResult,
  type AtomicRedTeamTestResult 
} from './atomic-red-team.js';

export { truncatePayload, sanitizePayload } from './utils.js';

