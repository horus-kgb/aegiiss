/**
 * Tests for authorization artifact verification
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  generateAuthorizationSignature,
  verifyAuthorizationSignature,
  isTargetAllowed,
  verifyAuthorizationArtifact,
} from '../authorization/artifact.js';
import type { AuthorizationArtifact } from '../authorization/artifact.js';

const SECRET_KEY = 'test-secret-key-minimum-32-characters-long';

describe('Authorization Artifact', () => {
  describe('HMAC Signature Generation', () => {
    it('should generate consistent signatures for same input', () => {
      const sig1 = generateAuthorizationSignature(
        'engagement-1',
        'user-1',
        ['192.168.1.1'],
        new Date('2025-01-16T00:00:00Z'),
        new Date('2025-01-17T00:00:00Z'),
        SECRET_KEY
      );
      
      const sig2 = generateAuthorizationSignature(
        'engagement-1',
        'user-1',
        ['192.168.1.1'],
        new Date('2025-01-16T00:00:00Z'),
        new Date('2025-01-17T00:00:00Z'),
        SECRET_KEY
      );
      
      expect(sig1).toBe(sig2);
    });

    it('should generate different signatures for different inputs', () => {
      const sig1 = generateAuthorizationSignature(
        'engagement-1',
        'user-1',
        ['192.168.1.1'],
        new Date('2025-01-16T00:00:00Z'),
        new Date('2025-01-17T00:00:00Z'),
        SECRET_KEY
      );
      
      const sig2 = generateAuthorizationSignature(
        'engagement-2', // Different engagement
        'user-1',
        ['192.168.1.1'],
        new Date('2025-01-16T00:00:00Z'),
        new Date('2025-01-17T00:00:00Z'),
        SECRET_KEY
      );
      
      expect(sig1).not.toBe(sig2);
    });
  });

  describe('Signature Verification', () => {
    it('should verify valid signature', () => {
      const artifact: AuthorizationArtifact = {
        id: 'artifact-1',
        engagement_id: 'engagement-1',
        approver_user_id: 'user-1',
        approver_signature: generateAuthorizationSignature(
          'engagement-1',
          'user-1',
          ['192.168.1.1'],
          new Date('2025-01-16T00:00:00Z'),
          new Date('2025-01-17T00:00:00Z'),
          SECRET_KEY
        ),
        signature_algorithm: 'HMAC-SHA256',
        allowed_targets: ['192.168.1.1'],
        allowed_time_window_start: new Date('2025-01-16T00:00:00Z'),
        allowed_time_window_end: new Date('2025-01-17T00:00:00Z'),
        allowed_tools: null,
        consent_file_path: null,
        consent_file_hash: null,
        metadata: {},
        created_at: new Date(),
      };

      const isValid = verifyAuthorizationSignature(artifact, SECRET_KEY);
      expect(isValid).toBe(true);
    });

    it('should reject tampered signature', () => {
      const artifact: AuthorizationArtifact = {
        id: 'artifact-1',
        engagement_id: 'engagement-1',
        approver_user_id: 'user-1',
        approver_signature: 'tampered-signature',
        signature_algorithm: 'HMAC-SHA256',
        allowed_targets: ['192.168.1.1'],
        allowed_time_window_start: new Date('2025-01-16T00:00:00Z'),
        allowed_time_window_end: new Date('2025-01-17T00:00:00Z'),
        allowed_tools: null,
        consent_file_path: null,
        consent_file_hash: null,
        metadata: {},
        created_at: new Date(),
      };

      const isValid = verifyAuthorizationSignature(artifact, SECRET_KEY);
      expect(isValid).toBe(false);
    });
  });

  describe('Target Validation', () => {
    it('should allow exact IP match', () => {
      const allowed = isTargetAllowed('192.168.1.1', ['192.168.1.1']);
      expect(allowed).toBe(true);
    });

    it('should allow CIDR range match', () => {
      const allowed = isTargetAllowed('192.168.1.10', ['192.168.1.0/24']);
      expect(allowed).toBe(true);
    });

    it('should reject IP outside CIDR range', () => {
      const allowed = isTargetAllowed('10.0.0.1', ['192.168.1.0/24']);
      expect(allowed).toBe(false);
    });

    it('should allow wildcard hostname match', () => {
      const allowed = isTargetAllowed('subdomain.example.com', ['*.example.com']);
      expect(allowed).toBe(true);
    });

    it('should handle URLs by extracting hostname', () => {
      const allowed = isTargetAllowed('https://192.168.1.1/path', ['192.168.1.1']);
      expect(allowed).toBe(true);
    });
  });

  describe('Authorization Verification', () => {
    beforeEach(() => {
      // Mock Supabase client
      vi.mock('../supabase.js', () => ({
        supabase: {
          from: vi.fn(() => ({
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                gte: vi.fn(() => ({
                  lte: vi.fn(() => ({
                    order: vi.fn(() => ({
                      limit: vi.fn(() => ({
                        data: [],
                        error: null,
                      })),
                    })),
                  })),
                })),
              })),
            })),
          })),
        },
      }));
    });

    it('should reject when no authorization artifact exists', async () => {
      const result = await verifyAuthorizationArtifact(
        'engagement-1',
        '192.168.1.1',
        'sqlmap',
        SECRET_KEY
      );

      expect(result.valid).toBe(false);
      expect(result.reason).toContain('No active authorization artifact');
    });
  });
});

