/**
 * @fileoverview Test setup and mocks
 * 
 * Configures test environment with mocked dependencies and
 * default configurations for isolated unit testing.
 * 
 * @module tests/setup
 */

import { vi } from 'vitest';

// Mock environment variables for tests
process.env.SUPABASE_URL = process.env.SUPABASE_URL || 'https://test.supabase.co';
process.env.SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || 'test-service-key';
process.env.REDIS_HOST = process.env.REDIS_HOST || 'localhost';
process.env.REDIS_PORT = process.env.REDIS_PORT || '6379';
process.env.WORKER_CONCURRENCY = process.env.WORKER_CONCURRENCY || '5';
process.env.JOB_TIMEOUT_MS = process.env.JOB_TIMEOUT_MS || '900000';
process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'; // Quiet during tests

// Mock logger to avoid console noise during tests
vi.mock('../logger.js', () => ({
  logger: {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
  logJob: vi.fn(),
  logContainer: vi.fn(),
}));

// Mock Supabase client
vi.mock('../supabase.js', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(() => Promise.resolve({ data: null, error: null })),
        })),
        insert: vi.fn(() => ({
          select: vi.fn(() => ({
            single: vi.fn(() => Promise.resolve({ data: { id: 'test-id' }, error: null })),
          })),
        })),
        update: vi.fn(() => ({
          eq: vi.fn(() => Promise.resolve({ error: null })),
        })),
      })),
    })),
  },
  updateJobStatus: vi.fn(),
  appendJobLog: vi.fn(),
  createArtifact: vi.fn(),
  createFinding: vi.fn(),
  getJobContext: vi.fn(),
  getToolManifest: vi.fn(),
  getEngagementScope: vi.fn(() => Promise.resolve('targets:\n  - example.com')),
}));

