/**
 * Database Schemas
 * 
 * Zod schemas for platform data models.
 * Independent from existing database schemas.
 */

import { z } from 'zod';

/**
 * Platform Job Schema
 */
export const PlatformJobSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  tool: z.string(),
  target: z.string(),
  status: z.enum(['queued', 'running', 'completed', 'failed', 'cancelled', 'paused']),
  progress: z.number().min(0).max(100),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export type PlatformJob = z.infer<typeof PlatformJobSchema>;

/**
 * Platform Finding Schema
 */
export const PlatformFindingSchema = z.object({
  id: z.string().uuid(),
  jobId: z.string().uuid(),
  title: z.string().min(1),
  description: z.string().optional(),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.number(),
});

export type PlatformFinding = z.infer<typeof PlatformFindingSchema>;

/**
 * Platform Event Schema
 */
export const PlatformEventSchema = z.object({
  id: z.string().uuid(),
  type: z.string(),
  userId: z.string().uuid().optional(),
  resourceId: z.string().uuid().optional(),
  resourceType: z.string().optional(),
  payload: z.record(z.unknown()),
  timestamp: z.number(),
});

export type PlatformEvent = z.infer<typeof PlatformEventSchema>;

/**
 * Platform Activity Schema
 */
export const PlatformActivitySchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  action: z.string(),
  resourceType: z.string().optional(),
  resourceId: z.string().uuid().optional(),
  metadata: z.record(z.unknown()).optional(),
  timestamp: z.number(),
});

export type PlatformActivity = z.infer<typeof PlatformActivitySchema>;

