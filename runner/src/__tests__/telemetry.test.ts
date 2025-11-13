/**
 * Telemetry Parser Tests - Phase 2
 */

import { describe, it, expect } from 'vitest';
import {
  parseZeekLog,
  parseSuricataAlert,
  parseOsqueryResult,
  parseAtomicRedTeamResult,
  extractAlertFromSuricataEvent,
  truncatePayload,
  type AtomicRedTeamTestResult,
} from '../telemetry/index.js';

describe('Telemetry Parsers', () => {
  describe('Zeek Parser', () => {
    it('should parse Zeek conn.log format', () => {
      const log = `#fields	ts	uid	id.orig_h	id.orig_p	id.resp_h	id.resp_p	proto	service	duration	orig_bytes	resp_bytes	conn_state	local_orig	local_resp	missed_bytes	history	orig_pkts	orig_ip_bytes	resp_pkts	resp_ip_bytes	tunnel_parents
1610123456.789	abc123	192.168.1.100	54321	192.168.1.1	443	tcp	ssl	1.5	100	200	SF	-	-	0	ShADadfF	10	600	20	1200	-`;

      const events = parseZeekLog(log, 'conn');

      expect(events).toHaveLength(1);
      expect(events[0].source).toBe('zeek');
      expect(events[0].eventType).toBe('network_connection');
      expect(events[0].payload['id.orig_h']).toBe('192.168.1.100');
      expect(events[0].payload['id.resp_h']).toBe('192.168.1.1');
    });

    it('should handle empty log', () => {
      const events = parseZeekLog('', 'conn');
      expect(events).toHaveLength(0);
    });
  });

  describe('Suricata Parser', () => {
    it('should parse Suricata EVE alert', () => {
      const alert = {
        event_type: 'alert',
        timestamp: '2024-01-15T10:00:00Z',
        alert: {
          signature_id: 1,
          signature: 'Test Alert',
          category: 'Test',
          severity: 3,
        },
        src_ip: '192.168.1.100',
        dst_ip: '192.168.1.1',
      };

      const events = parseSuricataAlert(JSON.stringify(alert));

      expect(events).toHaveLength(1);
      expect(events[0].source).toBe('suricata');
      expect(events[0].eventType).toBe('alert');
    });

    it('should extract alert from Suricata event', () => {
      const event = {
        source: 'suricata' as const,
        eventType: 'alert',
        payload: {
          alert: {
            signature_id: 1,
            signature: 'Test Alert',
            category: 'Test',
            severity: 3,
            tags: ['attack.t1003'],
          },
          src_ip: '192.168.1.100',
          dst_ip: '192.168.1.1',
        },
        timestamp: new Date(),
      };

      const alert = extractAlertFromSuricataEvent(event);

      expect(alert).not.toBeNull();
      expect(alert?.severity).toBe('high');
      expect(alert?.mappedMitreTechniques).toContain('T1003');
    });
  });

  describe('osquery Parser', () => {
    it('should parse osquery result', () => {
      const result = {
        name: 'processes',
        hostIdentifier: 'host1',
        queryData: [
          { pid: '1234', name: 'notepad.exe' },
          { pid: '5678', name: 'chrome.exe' },
        ],
      };

      const events = parseOsqueryResult(JSON.stringify(result));

      expect(events).toHaveLength(2);
      expect(events[0].source).toBe('osquery');
      expect(events[0].eventType).toBe('osquery_processes');
    });
  });

  describe('Atomic Red Team Parser', () => {
    it('should parse Atomic test result', () => {
      const result: AtomicRedTeamTestResult = {
        testId: 'T1003.001',
        testName: 'OS Credential Dumping',
        executor: 'powershell',
        command: 'reg save HKLM\\SAM sam.hiv',
        success: true,
        output: 'Success',
        mitreTechnique: 'T1003.001',
      };

      const events = parseAtomicRedTeamResult(result);

      expect(events).toHaveLength(1);
      expect(events[0].source).toBe('atomic-red-team');
      expect(events[0].eventType).toBe('test_execution');
      expect(events[0].payload.mitreTechnique).toBe('T1003.001');
    });
  });

  describe('Payload Truncation', () => {
    it('should truncate large payloads', () => {
      const largePayload: Record<string, unknown> = {
        data: 'x'.repeat(20000), // 20KB string
      };

      const truncated = truncatePayload(largePayload, 1000);

      expect(JSON.stringify(truncated).length).toBeLessThan(2000);
    });

    it('should not truncate small payloads', () => {
      const smallPayload = { data: 'small' };
      const result = truncatePayload(smallPayload, 1000);

      expect(result).toEqual(smallPayload);
    });
  });
});

