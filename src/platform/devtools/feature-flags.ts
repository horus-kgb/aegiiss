/**
 * Feature Flag Dashboard
 * 
 * Feature flag management (development only).
 */

interface FeatureFlag {
  key: string;
  enabled: boolean;
  description?: string;
}

const featureFlags = new Map<string, FeatureFlag>();

/**
 * Get feature flag
 */
export function getFlag(key: string): boolean {
  if (!import.meta.env.DEV) {
    return false;
  }

  const flag = featureFlags.get(key);
  return flag?.enabled || false;
}

/**
 * Set feature flag
 */
export function setFlag(
  key: string,
  enabled: boolean,
  description?: string
): void {
  if (!import.meta.env.DEV) {
    return;
  }

  featureFlags.set(key, {
    key,
    enabled,
    description,
  });
}

/**
 * Get all feature flags
 */
export function getAllFlags(): FeatureFlag[] {
  if (!import.meta.env.DEV) {
    return [];
  }

  return Array.from(featureFlags.values());
}

/**
 * Remove feature flag
 */
export function removeFlag(key: string): boolean {
  if (!import.meta.env.DEV) {
    return false;
  }

  return featureFlags.delete(key);
}

/**
 * Clear all feature flags
 */
export function clearFlags(): void {
  if (!import.meta.env.DEV) {
    return;
  }

  featureFlags.clear();
}

/**
 * Export feature flags
 */
export const featureFlagsHelper = {
  get: getFlag,
  set: setFlag,
  getAll: getAllFlags,
  remove: removeFlag,
  clear: clearFlags,
};

