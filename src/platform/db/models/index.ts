/**
 * Versioned Data Models
 * 
 * Support for schema evolution and versioning.
 */

/**
 * Model Version
 */
export interface ModelVersion {
  version: string;
  schema: unknown;
  migrations?: Array<(data: unknown) => unknown>;
}

/**
 * Model Registry
 */
const modelRegistry = new Map<string, ModelVersion[]>();

/**
 * Register a model version
 */
export function registerModelVersion(
  modelName: string,
  version: ModelVersion
): void {
  const versions = modelRegistry.get(modelName) || [];
  versions.push(version);
  versions.sort((a, b) => a.version.localeCompare(b.version));
  modelRegistry.set(modelName, versions);
}

/**
 * Get model version
 */
export function getModelVersion(
  modelName: string,
  version: string
): ModelVersion | null {
  const versions = modelRegistry.get(modelName);
  if (!versions) {
    return null;
  }
  return versions.find((v) => v.version === version) || null;
}

/**
 * Get latest model version
 */
export function getLatestModelVersion(modelName: string): ModelVersion | null {
  const versions = modelRegistry.get(modelName);
  if (!versions || versions.length === 0) {
    return null;
  }
  return versions[versions.length - 1];
}

/**
 * Migrate data to latest version
 */
export function migrateToLatest(
  modelName: string,
  data: unknown,
  fromVersion?: string
): unknown {
  const versions = modelRegistry.get(modelName);
  if (!versions || versions.length === 0) {
    return data;
  }

  let currentVersion = fromVersion || versions[0].version;
  let migrated = data;

  for (const version of versions) {
    if (version.version <= currentVersion) {
      continue;
    }

    if (version.migrations) {
      for (const migration of version.migrations) {
        migrated = migration(migrated);
      }
    }

    currentVersion = version.version;
  }

  return migrated;
}

/**
 * Export model management
 */
export const models = {
  register: registerModelVersion,
  getVersion: getModelVersion,
  getLatest: getLatestModelVersion,
  migrate: migrateToLatest,
};

