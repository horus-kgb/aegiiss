/**
 * Threat Intelligence Types
 */

export interface IPReputation {
  ip: string;
  reputation: 'clean' | 'suspicious' | 'malicious' | 'unknown';
  score: number;
  sources: string[];
  lastSeen?: Date;
  country?: string;
  asn?: string;
  details?: Record<string, any>;
}

export interface IOCResult {
  type: 'hash' | 'url' | 'domain' | 'ip';
  value: string;
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
  matches: Array<{
    source: string;
    description: string;
    firstSeen?: Date;
    lastSeen?: Date;
  }>;
}

export interface GeoIPData {
  ip: string;
  country: string;
  countryCode: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  asn?: string;
  isp?: string;
}

export interface ThreatFeed {
  id: string;
  name: string;
  url: string;
  format: 'json' | 'csv' | 'txt';
  enabled: boolean;
  lastUpdate?: Date;
}

