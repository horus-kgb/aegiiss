/**
 * @fileoverview API client module exports
 * 
 * Central export point for all API clients used in the frontend.
 * Provides clean, type-safe interfaces to backend services.
 * 
 * @module api
 */

// Tool Runner API
export {
  createToolExecutionJob,
  getJobStatus,
  cancelRunningJob,
  // Legacy names for backward compatibility
  createJob,
  getJob,
  killJob,
  type CreateJobRequest,
  type JobStatusResponse,
  type JobStatus,
  type JobArtifact,
  type SecurityFinding,
} from './toolRunner.js';

