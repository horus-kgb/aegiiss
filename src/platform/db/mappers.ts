/**
 * Data Mappers
 * 
 * Transform data between database format and platform format.
 */

import type {
  PlatformJob,
  PlatformFinding,
  PlatformEvent,
  PlatformActivity,
} from './schemas';

/**
 * Map database job to platform job
 */
export function mapJobToPlatform(dbJob: unknown): PlatformJob {
  // In production, this would map from actual database format
  // For now, assume it's already in platform format
  return dbJob as PlatformJob;
}

/**
 * Map platform job to database format
 */
export function mapJobToDatabase(platformJob: PlatformJob): unknown {
  // In production, this would map to actual database format
  // For now, return as-is
  return platformJob;
}

/**
 * Map database finding to platform finding
 */
export function mapFindingToPlatform(dbFinding: unknown): PlatformFinding {
  return dbFinding as PlatformFinding;
}

/**
 * Map platform finding to database format
 */
export function mapFindingToDatabase(platformFinding: PlatformFinding): unknown {
  return platformFinding;
}

/**
 * Map database event to platform event
 */
export function mapEventToPlatform(dbEvent: unknown): PlatformEvent {
  return dbEvent as PlatformEvent;
}

/**
 * Map platform event to database format
 */
export function mapEventToDatabase(platformEvent: PlatformEvent): unknown {
  return platformEvent;
}

/**
 * Map database activity to platform activity
 */
export function mapActivityToPlatform(dbActivity: unknown): PlatformActivity {
  return dbActivity as PlatformActivity;
}

/**
 * Map platform activity to database format
 */
export function mapActivityToDatabase(platformActivity: PlatformActivity): unknown {
  return platformActivity;
}

/**
 * Export mappers
 */
export const mappers = {
  job: {
    toPlatform: mapJobToPlatform,
    toDatabase: mapJobToDatabase,
  },
  finding: {
    toPlatform: mapFindingToPlatform,
    toDatabase: mapFindingToDatabase,
  },
  event: {
    toPlatform: mapEventToPlatform,
    toDatabase: mapEventToDatabase,
  },
  activity: {
    toPlatform: mapActivityToPlatform,
    toDatabase: mapActivityToDatabase,
  },
};

