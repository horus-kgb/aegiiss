/**
 * Tests for security checks and RBAC enforcement
 */

import { describe, it, expect } from 'vitest';
import { performComprehensiveSecurityCheck } from '../security/checks.js';
import type { ToolManifest } from '../types.js';

const sampleDestructiveManifest: ToolManifest = {
  name: 'sqlmap',
  image: 'sqlmapproject/sqlmap:latest',
  command: ['python3', 'sqlmap.py'],
  parameters: [],
  output: [],
  safety: {
    destructive: true,
    requires_lab_mode: true,
    resource_limits: {
      cpus: '1.0',
      memory: '1g',
      timeout_seconds: 3600,
    },
  },
};

const sampleSafeManifest: ToolManifest = {
  name: 'nmap',
  image: 'aegis/nmap-runner:1.0.0',
  command: ['nmap'],
  parameters: [],
  output: [],
  safety: {
    destructive: false,
    requires_lab_mode: false,
    resource_limits: {
      cpus: '0.5',
      memory: '512m',
      timeout_seconds: 900,
    },
  },
};

describe('Security Checks', () => {
  describe('Lab Mode Enforcement', () => {
    it('should reject destructive tool when lab_mode is false', () => {
      const result = performComprehensiveSecurityCheck(
        sampleDestructiveManifest,
        'sqlmap',
        '192.168.1.1',
        {
          userRole: 'red',
          isLabMode: false,
          hasAuthorization: true,
          userId: 'user-1',
          engagementId: 'engagement-1',
        },
        'targets:\n  - 192.168.1.1'
      );

      expect(result.allowed).toBe(false);
      expect(result.denialReason).toContain('lab_mode');
    });

    it('should allow destructive tool when lab_mode is true and authorized', () => {
      const result = performComprehensiveSecurityCheck(
        sampleDestructiveManifest,
        'sqlmap',
        '192.168.1.1',
        {
          userRole: 'red',
          isLabMode: true,
          hasAuthorization: true,
          userId: 'user-1',
          engagementId: 'engagement-1',
        },
        'targets:\n  - 192.168.1.1'
      );

      expect(result.allowed).toBe(true);
    });
  });

  describe('RBAC Enforcement', () => {
    it('should reject destructive tool when user role is viewer', () => {
      const result = performComprehensiveSecurityCheck(
        sampleDestructiveManifest,
        'sqlmap',
        '192.168.1.1',
        {
          userRole: 'viewer',
          isLabMode: true,
          hasAuthorization: true,
          userId: 'user-1',
          engagementId: 'engagement-1',
        },
        'targets:\n  - 192.168.1.1'
      );

      expect(result.allowed).toBe(false);
      expect(result.denialReason).toContain('role');
    });

    it('should allow safe tool for any role', () => {
      const result = performComprehensiveSecurityCheck(
        sampleSafeManifest,
        'nmap',
        '192.168.1.1',
        {
          userRole: 'viewer',
          isLabMode: false,
          hasAuthorization: false,
          userId: 'user-1',
          engagementId: 'engagement-1',
        },
        'targets:\n  - 192.168.1.1'
      );

      expect(result.allowed).toBe(true);
    });
  });

  describe('Scope Validation', () => {
    it('should reject target outside engagement scope', () => {
      const result = performComprehensiveSecurityCheck(
        sampleSafeManifest,
        'nmap',
        '10.0.0.1', // Not in scope
        {
          userRole: 'red',
          isLabMode: false,
          hasAuthorization: false,
          userId: 'user-1',
          engagementId: 'engagement-1',
        },
        'targets:\n  - 192.168.1.1' // Only this IP is in scope
      );

      expect(result.allowed).toBe(false);
      expect(result.denialReason).toContain('scope');
    });

    it('should allow target within engagement scope', () => {
      const result = performComprehensiveSecurityCheck(
        sampleSafeManifest,
        'nmap',
        '192.168.1.1', // In scope
        {
          userRole: 'red',
          isLabMode: false,
          hasAuthorization: false,
          userId: 'user-1',
          engagementId: 'engagement-1',
        },
        'targets:\n  - 192.168.1.1'
      );

      expect(result.allowed).toBe(true);
    });
  });

  describe('Authorization Artifact Requirement', () => {
    it('should reject destructive tool without authorization', () => {
      const result = performComprehensiveSecurityCheck(
        sampleDestructiveManifest,
        'sqlmap',
        '192.168.1.1',
        {
          userRole: 'red',
          isLabMode: true,
          hasAuthorization: false, // No authorization artifact
          userId: 'user-1',
          engagementId: 'engagement-1',
        },
        'targets:\n  - 192.168.1.1'
      );

      expect(result.allowed).toBe(false);
      expect(result.denialReason).toContain('authorization');
    });
  });
});

