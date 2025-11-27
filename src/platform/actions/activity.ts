/**
 * Activity Feed Generator
 * 
 * Generate user activity feeds from audit logs and events.
 */

import { adapters } from '../db/adapters';
import type { PlatformActivity } from '../db/schemas';

/**
 * Generate activity from audit log
 */
export async function generateActivity(
  userId: string,
  action: string,
  resourceType?: string,
  resourceId?: string,
  metadata?: Record<string, unknown>
): Promise<PlatformActivity> {
  return adapters.activities.create({
    userId,
    action,
    resourceType,
    resourceId,
    metadata,
  });
}

/**
 * Get activity feed for a user
 */
export async function getActivityFeed(
  userId: string,
  limit: number = 50
): Promise<PlatformActivity[]> {
  const activities = await adapters.activities.findAll({ userId });
  return activities
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit);
}

/**
 * Get recent activities
 */
export async function getRecentActivities(
  limit: number = 50
): Promise<PlatformActivity[]> {
  const activities = await adapters.activities.findAll();
  return activities
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit);
}

/**
 * Get activities by resource
 */
export async function getActivitiesByResource(
  resourceType: string,
  resourceId: string
): Promise<PlatformActivity[]> {
  return adapters.activities.findAll({ resourceType, resourceId });
}

/**
 * Export activity feed
 */
export const activity = {
  generate: generateActivity,
  getFeed: getActivityFeed,
  getRecent: getRecentActivities,
  getByResource: getActivitiesByResource,
};

