/**
 * @fileoverview Type definitions for telemetry parsing and ingestion
 * 
 * This module defines the core types used throughout the telemetry system
 * for consistent type safety and clear interfaces.
 * 
 * @module telemetry/types
 */

/**
 * Supported telemetry source systems
 * 
 * Each source represents a different security tool or system that generates
 * telemetry data that we ingest and normalize.
 */
export type TelemetrySource = 
  | 'zeek'           // Zeek network monitoring
  | 'suricata'       // Suricata IDS/IPS
  | 'osquery'        // osquery host-based monitoring
  | 'atomic-red-team' // Atomic Red Team adversary emulation
  | 'nmap'           // Nmap network scanning
  | 'custom';        // Custom/internal sources

/**
 * Normalized telemetry event structure
 * 
 * All telemetry from various sources is normalized into this structure
 * before being stored in the database.
 */
export interface TelemetryEvent {
  /** Source system that generated the event */
  source: TelemetrySource;
  
  /** Event type/category (e.g., 'network_connection', 'alert', 'process') */
  eventType: string;
  
  /** Normalized event payload - all source-specific data normalized here */
  payload: Record<string, unknown>;
  
  /** Timestamp when the event occurred (from source, or ingestion time) */
  timestamp: Date;
}

/**
 * Normalized security alert structure
 * 
 * Alerts are extracted from telemetry events and represent security
 * findings or detections that need attention.
 */
export interface SecurityAlert {
  /** ID of the rule that generated this alert (Sigma rule ID, Suricata SID, etc.) */
  ruleId?: string;
  
  /** Severity level of the alert */
  severity: AlertSeverity;
  
  /** Human-readable description of what was detected */
  description: string;
  
  /** Short title/summary of the alert */
  title?: string;
  
  /** MITRE ATT&CK techniques mapped to this alert */
  mappedMitreTechniques?: string[];
  
  /** CWE identifiers related to this alert */
  mappedCweIdentifiers?: string[];
  
  /** Source IP address (if applicable) */
  sourceIp?: string;
  
  /** Destination IP address (if applicable) */
  destinationIp?: string;
  
  /** Source port number (if applicable) */
  sourcePort?: number;
  
  /** Destination port number (if applicable) */
  destinationPort?: number;
  
  /** Hostname where the alert was generated */
  hostname?: string;
  
  /** User account associated with the alert */
  user?: string;
  
  /** Process name associated with the alert */
  processName?: string;
  
  /** Original raw event data for forensic context */
  rawEvent?: Record<string, unknown>;
}

/**
 * Alert severity levels
 * 
 * Maps to standard security severity classifications used throughout AEGIS.
 */
export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';

/**
 * Zeek log types supported by the parser
 */
export type ZeekLogType = 'conn' | 'http' | 'dns';

/**
 * Configuration for payload truncation to prevent DoS
 */
export interface PayloadTruncationConfig {
  /** Maximum size in bytes before truncation occurs */
  maxSizeBytes: number;
  
  /** Whether to log truncation events */
  logTruncation: boolean;
}

