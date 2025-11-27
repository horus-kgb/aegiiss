/**
 * Database Adapters
 * 
 * Abstraction layer for database operations.
 * Uses in-memory storage by default (can be extended to use Supabase or other DBs).
 */

import type {
  PlatformJob,
  PlatformFinding,
  PlatformEvent,
  PlatformActivity,
  DatabaseAdapter,
} from './types';
import {
  PlatformJobSchema,
  PlatformFindingSchema,
  PlatformEventSchema,
  PlatformActivitySchema,
} from './schemas';

// In-memory stores (in production, connect to actual database)
const jobStore = new Map<string, PlatformJob>();
const findingStore = new Map<string, PlatformFinding>();
const eventStore = new Map<string, PlatformEvent>();
const activityStore = new Map<string, PlatformActivity>();

/**
 * Jobs Adapter
 */
export const jobsAdapter: DatabaseAdapter<PlatformJob> = {
  async findById(id: string): Promise<PlatformJob | null> {
    return jobStore.get(id) || null;
  },

  async findAll(filters?: Record<string, unknown>): Promise<PlatformJob[]> {
    let jobs = Array.from(jobStore.values());

    if (filters) {
      for (const [key, value] of Object.entries(filters)) {
        jobs = jobs.filter((job) => (job as Record<string, unknown>)[key] === value);
      }
    }

    return jobs;
  },

  async create(data: Omit<PlatformJob, 'id' | 'createdAt' | 'updatedAt'>): Promise<PlatformJob> {
    const now = Date.now();
    const job: PlatformJob = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };

    const validated = PlatformJobSchema.parse(job);
    jobStore.set(job.id, validated);
    return validated;
  },

  async update(id: string, data: Partial<PlatformJob>): Promise<PlatformJob> {
    const existing = jobStore.get(id);
    if (!existing) {
      throw new Error(`Job not found: ${id}`);
    }

    const updated: PlatformJob = {
      ...existing,
      ...data,
      updatedAt: Date.now(),
    };

    const validated = PlatformJobSchema.parse(updated);
    jobStore.set(id, validated);
    return validated;
  },

  async delete(id: string): Promise<boolean> {
    return jobStore.delete(id);
  },
};

/**
 * Findings Adapter
 */
export const findingsAdapter: DatabaseAdapter<PlatformFinding> = {
  async findById(id: string): Promise<PlatformFinding | null> {
    return findingStore.get(id) || null;
  },

  async findAll(filters?: Record<string, unknown>): Promise<PlatformFinding[]> {
    let findings = Array.from(findingStore.values());

    if (filters) {
      for (const [key, value] of Object.entries(filters)) {
        findings = findings.filter(
          (finding) => (finding as Record<string, unknown>)[key] === value
        );
      }
    }

    return findings;
  },

  async create(
    data: Omit<PlatformFinding, 'id' | 'createdAt'>
  ): Promise<PlatformFinding> {
    const finding: PlatformFinding = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };

    const validated = PlatformFindingSchema.parse(finding);
    findingStore.set(finding.id, validated);
    return validated;
  },

  async update(id: string, data: Partial<PlatformFinding>): Promise<PlatformFinding> {
    const existing = findingStore.get(id);
    if (!existing) {
      throw new Error(`Finding not found: ${id}`);
    }

    const updated: PlatformFinding = {
      ...existing,
      ...data,
    };

    const validated = PlatformFindingSchema.parse(updated);
    findingStore.set(id, validated);
    return validated;
  },

  async delete(id: string): Promise<boolean> {
    return findingStore.delete(id);
  },
};

/**
 * Events Adapter
 */
export const eventsAdapter: DatabaseAdapter<PlatformEvent> = {
  async findById(id: string): Promise<PlatformEvent | null> {
    return eventStore.get(id) || null;
  },

  async findAll(filters?: Record<string, unknown>): Promise<PlatformEvent[]> {
    let events = Array.from(eventStore.values());

    if (filters) {
      for (const [key, value] of Object.entries(filters)) {
        events = events.filter((event) => (event as Record<string, unknown>)[key] === value);
      }
    }

    return events;
  },

  async create(data: Omit<PlatformEvent, 'id' | 'timestamp'>): Promise<PlatformEvent> {
    const event: PlatformEvent = {
      ...data,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    const validated = PlatformEventSchema.parse(event);
    eventStore.set(event.id, validated);
    return validated;
  },

  async update(id: string, data: Partial<PlatformEvent>): Promise<PlatformEvent> {
    const existing = eventStore.get(id);
    if (!existing) {
      throw new Error(`Event not found: ${id}`);
    }

    const updated: PlatformEvent = {
      ...existing,
      ...data,
    };

    const validated = PlatformEventSchema.parse(updated);
    eventStore.set(id, validated);
    return validated;
  },

  async delete(id: string): Promise<boolean> {
    return eventStore.delete(id);
  },
};

/**
 * Activities Adapter
 */
export const activitiesAdapter: DatabaseAdapter<PlatformActivity> = {
  async findById(id: string): Promise<PlatformActivity | null> {
    return activityStore.get(id) || null;
  },

  async findAll(filters?: Record<string, unknown>): Promise<PlatformActivity[]> {
    let activities = Array.from(activityStore.values());

    if (filters) {
      for (const [key, value] of Object.entries(filters)) {
        activities = activities.filter(
          (activity) => (activity as Record<string, unknown>)[key] === value
        );
      }
    }

    return activities;
  },

  async create(
    data: Omit<PlatformActivity, 'id' | 'timestamp'>
  ): Promise<PlatformActivity> {
    const activity: PlatformActivity = {
      ...data,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    const validated = PlatformActivitySchema.parse(activity);
    activityStore.set(activity.id, validated);
    return validated;
  },

  async update(id: string, data: Partial<PlatformActivity>): Promise<PlatformActivity> {
    const existing = activityStore.get(id);
    if (!existing) {
      throw new Error(`Activity not found: ${id}`);
    }

    const updated: PlatformActivity = {
      ...existing,
      ...data,
    };

    const validated = PlatformActivitySchema.parse(updated);
    activityStore.set(id, validated);
    return validated;
  },

  async delete(id: string): Promise<boolean> {
    return activityStore.delete(id);
  },
};

/**
 * Export all adapters
 */
export const adapters = {
  jobs: jobsAdapter,
  findings: findingsAdapter,
  events: eventsAdapter,
  activities: activitiesAdapter,
};

