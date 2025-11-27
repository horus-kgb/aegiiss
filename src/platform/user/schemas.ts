/**
 * User Profile & Preferences Schemas
 * 
 * Zod schemas for user data validation.
 */

import { z } from 'zod';

/**
 * User Profile Schema
 */
export const UserProfileSchema = z.object({
  userId: z.string().uuid(),
  displayName: z.string().min(1).max(100).optional(),
  avatarUrl: z.string().url().optional().nullable(),
  bio: z.string().max(500).optional(),
  timezone: z.string().optional(),
  locale: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;

/**
 * User Preferences Schema
 */
export const UserPreferencesSchema = z.object({
  userId: z.string().uuid(),
  theme: z.enum(['light', 'dark', 'system']).default('system'),
  language: z.string().default('en'),
  dateFormat: z.string().default('YYYY-MM-DD'),
  timeFormat: z.enum(['12h', '24h']).default('24h'),
  uiScale: z.number().min(0.5).max(2).default(1),
  fontScale: z.number().min(0.5).max(2).default(1),
  sidebarCollapsed: z.boolean().default(false),
  metadata: z.record(z.unknown()).optional(),
  updatedAt: z.number(),
});

export type UserPreferences = z.infer<typeof UserPreferencesSchema>;

/**
 * Notification Settings Schema
 */
export const NotificationSettingsSchema = z.object({
  userId: z.string().uuid(),
  email: z.object({
    enabled: z.boolean().default(true),
    jobCompleted: z.boolean().default(true),
    jobFailed: z.boolean().default(true),
    findingDetected: z.boolean().default(true),
    weeklyDigest: z.boolean().default(false),
  }),
  browser: z.object({
    enabled: z.boolean().default(true),
    jobCompleted: z.boolean().default(true),
    jobFailed: z.boolean().default(true),
    findingDetected: z.boolean().default(true),
  }),
  webhook: z.object({
    enabled: z.boolean().default(false),
    url: z.string().url().optional(),
    events: z.array(z.string()).default([]),
  }),
  updatedAt: z.number(),
});

export type NotificationSettings = z.infer<typeof NotificationSettingsSchema>;

/**
 * Tool Preferences Schema
 */
export const ToolPreferencesSchema = z.object({
  userId: z.string().uuid(),
  toolId: z.string(),
  preferences: z.record(z.unknown()),
  updatedAt: z.number(),
});

export type ToolPreferences = z.infer<typeof ToolPreferencesSchema>;

