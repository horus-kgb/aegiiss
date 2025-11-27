/**
 * Tool Preferences Management
 * 
 * Tool-specific user preferences.
 */

import {
  ToolPreferencesSchema,
  type ToolPreferences,
} from './schemas';

// In-memory store (in production, use platform.db layer)
const toolPreferencesStore = new Map<string, ToolPreferences>();

function getKey(userId: string, toolId: string): string {
  return `${userId}:${toolId}`;
}

/**
 * Get tool preferences
 */
export async function getToolPreferences(
  userId: string,
  toolId: string
): Promise<ToolPreferences | null> {
  const key = getKey(userId, toolId);
  return toolPreferencesStore.get(key) || null;
}

/**
 * Get tool preference value
 */
export async function getToolPreference<T = unknown>(
  userId: string,
  toolId: string,
  key: string
): Promise<T | null> {
  const preferences = await getToolPreferences(userId, toolId);
  if (!preferences) {
    return null;
  }
  return (preferences.preferences[key] as T) || null;
}

/**
 * Create or update tool preferences
 */
export async function upsertToolPreferences(
  userId: string,
  toolId: string,
  preferences: Record<string, unknown>
): Promise<ToolPreferences> {
  const key = getKey(userId, toolId);
  const existing = await getToolPreferences(userId, toolId);
  const now = Date.now();

  const toolPrefs: ToolPreferences = {
    userId,
    toolId,
    preferences: {
      ...existing?.preferences,
      ...preferences,
    },
    updatedAt: now,
  };

  // Validate
  const validated = ToolPreferencesSchema.parse(toolPrefs);
  toolPreferencesStore.set(key, validated);

  return validated;
}

/**
 * Update tool preferences
 */
export async function updateToolPreferences(
  userId: string,
  toolId: string,
  preferences: Record<string, unknown>
): Promise<ToolPreferences> {
  return upsertToolPreferences(userId, toolId, preferences);
}

/**
 * Delete tool preferences
 */
export async function deleteToolPreferences(
  userId: string,
  toolId: string
): Promise<boolean> {
  const key = getKey(userId, toolId);
  return toolPreferencesStore.delete(key);
}

/**
 * Get all tool preferences for a user
 */
export async function getAllToolPreferences(
  userId: string
): Promise<ToolPreferences[]> {
  const all: ToolPreferences[] = [];
  const prefix = `${userId}:`;

  for (const [key, prefs] of toolPreferencesStore.entries()) {
    if (key.startsWith(prefix)) {
      all.push(prefs);
    }
  }

  return all;
}

/**
 * Validate tool preferences
 */
export function validateToolPreferences(data: unknown): ToolPreferences {
  return ToolPreferencesSchema.parse(data);
}

