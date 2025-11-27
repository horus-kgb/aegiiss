/**
 * User Preferences Management
 * 
 * Platform-level user preferences.
 * Independent from existing user preferences.
 */

import {
  UserPreferencesSchema,
  type UserPreferences,
} from './schemas';

// In-memory store (in production, use platform.db layer)
const preferencesStore = new Map<string, UserPreferences>();

/**
 * Get user preferences
 */
export async function getPreferences(
  userId: string
): Promise<UserPreferences | null> {
  return preferencesStore.get(userId) || null;
}

/**
 * Get user preference value
 */
export async function getPreference<T = unknown>(
  userId: string,
  key: keyof UserPreferences
): Promise<T | null> {
  const preferences = await getPreferences(userId);
  if (!preferences) {
    return null;
  }
  return (preferences[key] as T) || null;
}

/**
 * Create or update user preferences
 */
export async function upsertPreferences(
  userId: string,
  data: Partial<Omit<UserPreferences, 'userId' | 'updatedAt'>>
): Promise<UserPreferences> {
  const existing = await getPreferences(userId);
  const now = Date.now();

  const preferences: UserPreferences = {
    userId,
    ...existing,
    ...data,
    updatedAt: now,
  };

  // Validate and apply defaults
  const validated = UserPreferencesSchema.parse(preferences);
  preferencesStore.set(userId, validated);

  return validated;
}

/**
 * Update user preferences
 */
export async function updatePreferences(
  userId: string,
  data: Partial<Omit<UserPreferences, 'userId' | 'updatedAt'>>
): Promise<UserPreferences> {
  return upsertPreferences(userId, data);
}

/**
 * Reset user preferences to defaults
 */
export async function resetPreferences(userId: string): Promise<UserPreferences> {
  const now = Date.now();
  const defaults: UserPreferences = {
    userId,
    theme: 'system',
    language: 'en',
    dateFormat: 'YYYY-MM-DD',
    timeFormat: '24h',
    uiScale: 1,
    fontScale: 1,
    sidebarCollapsed: false,
    updatedAt: now,
  };

  preferencesStore.set(userId, defaults);
  return defaults;
}

/**
 * Validate preferences data
 */
export function validatePreferences(data: unknown): UserPreferences {
  return UserPreferencesSchema.parse(data);
}

