/**
 * User Profile Management
 * 
 * Platform-level user profile management.
 * Independent from existing profiles table.
 */

import { UserProfileSchema, type UserProfile } from './schemas';

// In-memory store (in production, use platform.db layer)
const profileStore = new Map<string, UserProfile>();

/**
 * Get user profile
 */
export async function getProfile(userId: string): Promise<UserProfile | null> {
  return profileStore.get(userId) || null;
}

/**
 * Create or update user profile
 */
export async function upsertProfile(
  userId: string,
  data: Partial<Omit<UserProfile, 'userId' | 'createdAt' | 'updatedAt'>>
): Promise<UserProfile> {
  const existing = await getProfile(userId);
  const now = Date.now();

  const profile: UserProfile = {
    userId,
    ...existing,
    ...data,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  // Validate
  const validated = UserProfileSchema.parse(profile);
  profileStore.set(userId, validated);

  return validated;
}

/**
 * Update user profile
 */
export async function updateProfile(
  userId: string,
  data: Partial<Omit<UserProfile, 'userId' | 'createdAt' | 'updatedAt'>>
): Promise<UserProfile> {
  const existing = await getProfile(userId);
  if (!existing) {
    throw new Error(`Profile not found for user: ${userId}`);
  }

  return upsertProfile(userId, data);
}

/**
 * Delete user profile
 */
export async function deleteProfile(userId: string): Promise<boolean> {
  return profileStore.delete(userId);
}

/**
 * Validate profile data
 */
export function validateProfile(data: unknown): UserProfile {
  return UserProfileSchema.parse(data);
}

