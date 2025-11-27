/**
 * Query Helpers
 * 
 * Reusable query patterns for common operations.
 */

import { adapters } from './adapters';
import type { QueryOptions, QueryResult } from './types';
import type { PlatformJob, PlatformFinding, PlatformActivity } from './schemas';

/**
 * Find active jobs
 */
export async function findActiveJobs(): Promise<PlatformJob[]> {
  return adapters.jobs.findAll({ status: 'running' });
}

/**
 * Find jobs by status
 */
export async function findJobsByStatus(
  status: PlatformJob['status']
): Promise<PlatformJob[]> {
  return adapters.jobs.findAll({ status });
}

/**
 * Find findings by severity
 */
export async function findFindingsBySeverity(
  severity: PlatformFinding['severity']
): Promise<PlatformFinding[]> {
  return adapters.findings.findAll({ severity });
}

/**
 * Find findings by job
 */
export async function findFindingsByJob(jobId: string): Promise<PlatformFinding[]> {
  return adapters.findings.findAll({ jobId });
}

/**
 * Find activities by user
 */
export async function findActivitiesByUser(
  userId: string,
  options?: QueryOptions
): Promise<QueryResult<PlatformActivity>> {
  const all = await adapters.activities.findAll({ userId });
  
  // Apply sorting
  let sorted = [...all];
  if (options?.orderBy) {
    sorted.sort((a, b) => {
      const aVal = (a as Record<string, unknown>)[options.orderBy!];
      const bVal = (b as Record<string, unknown>)[options.orderBy!];
      
      if (aVal < bVal) return options.orderDirection === 'desc' ? 1 : -1;
      if (aVal > bVal) return options.orderDirection === 'desc' ? -1 : 1;
      return 0;
    });
  }

  // Apply pagination
  const limit = options?.limit || 100;
  const offset = options?.offset || 0;
  const paginated = sorted.slice(offset, offset + limit);

  return {
    data: paginated,
    total: sorted.length,
    limit,
    offset,
  };
}

/**
 * Find recent activities
 */
export async function findRecentActivities(
  limit: number = 50
): Promise<PlatformActivity[]> {
  const all = await adapters.activities.findAll();
  return all
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit);
}

/**
 * Count jobs by status
 */
export async function countJobsByStatus(): Promise<Record<string, number>> {
  const jobs = await adapters.jobs.findAll();
  const counts: Record<string, number> = {};

  for (const job of jobs) {
    counts[job.status] = (counts[job.status] || 0) + 1;
  }

  return counts;
}

/**
 * Count findings by severity
 */
export async function countFindingsBySeverity(): Promise<Record<string, number>> {
  const findings = await adapters.findings.findAll();
  const counts: Record<string, number> = {};

  for (const finding of findings) {
    counts[finding.severity] = (counts[finding.severity] || 0) + 1;
  }

  return counts;
}

/**
 * Export query helpers
 */
export const queries = {
  jobs: {
    findActive: findActiveJobs,
    findByStatus: findJobsByStatus,
    countByStatus: countJobsByStatus,
  },
  findings: {
    findBySeverity: findFindingsBySeverity,
    findByJob: findFindingsByJob,
    countBySeverity: countFindingsBySeverity,
  },
  activities: {
    findByUser: findActivitiesByUser,
    findRecent: findRecentActivities,
  },
};

