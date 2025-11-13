/**
 * @fileoverview Vitest configuration for Tool Runner tests
 * 
 * Configures Vitest for testing the AEGIS Tool Runner microservice.
 * Uses Node.js environment for backend testing.
 * 
 * @module vitest.config
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Use Node.js environment (not browser/DOM)
    environment: 'node',
    
    // Test file patterns
    include: ['src/**/*.test.ts', 'src/**/__tests__/**/*.ts'],
    exclude: ['node_modules', 'dist', 'src/__tests__/setup.ts'],
    
    // Global test setup/teardown
    setupFiles: ['./src/__tests__/setup.ts'],
    
    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/__tests__/',
        '**/*.d.ts',
        '**/*.config.ts',
      ],
    },
    
    // Timeout for tests (30 seconds)
    testTimeout: 30000,
    
    // Enable globals (describe, it, expect available without imports)
    globals: false,
    
    // Reporter configuration
    reporters: ['verbose'],
  },
});

