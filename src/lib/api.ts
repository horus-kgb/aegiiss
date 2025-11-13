/**
 * @fileoverview Legacy API client exports
 * 
 * This file maintains backward compatibility with existing code.
 * New code should import from './api/toolRunner' directly.
 * 
 * @deprecated Use imports from './api/index' instead
 * @module api
 */

// Re-export from new modular API structure
export * from './api/index.js';

