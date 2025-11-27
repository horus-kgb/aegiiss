/**
 * Autopilot Monitoring Module
 * 
 * Provides real-time monitoring via SSE/WebSocket streams.
 * Uses existing monitoring infrastructure.
 */

import type { JobExecutionUpdate } from '../types';

/**
 * Subscription callback type
 */
type UpdateCallback = (update: JobExecutionUpdate) => void;

/**
 * In-memory subscription registry
 */
class MonitoringSubscriptions {
  private subscriptions: Map<string, Set<UpdateCallback>> = new Map();

  /**
   * Subscribe to job updates
   */
  subscribe(jobId: string, callback: UpdateCallback): () => void {
    if (!this.subscriptions.has(jobId)) {
      this.subscriptions.set(jobId, new Set());
    }

    this.subscriptions.get(jobId)!.add(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.subscriptions.get(jobId);
      if (callbacks) {
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          this.subscriptions.delete(jobId);
        }
      }
    };
  }

  /**
   * Notify subscribers of an update
   */
  notify(jobId: string, update: JobExecutionUpdate): void {
    const callbacks = this.subscriptions.get(jobId);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(update);
        } catch (error) {
          console.error(`Error in monitoring callback for job ${jobId}:`, error);
        }
      });
    }
  }

  /**
   * Get all subscribed job IDs
   */
  getSubscribedJobs(): string[] {
    return Array.from(this.subscriptions.keys());
  }
}

const subscriptions = new MonitoringSubscriptions();

/**
 * Subscribe to real-time job updates
 * 
 * In production, this would connect to SSE/WebSocket streams.
 * For now, it's a placeholder that shows the API.
 */
export function subscribe(jobId: string, callback: UpdateCallback): () => void {
  // In production, this would:
  // 1. Connect to SSE endpoint: `${runnerUrl}/api/jobs/${jobId}/stream`
  // 2. Parse incoming events
  // 3. Call callback with updates
  
  // Placeholder implementation
  const unsubscribe = subscriptions.subscribe(jobId, callback);
  
  // In production, would also set up SSE connection:
  /*
  const runnerUrl = import.meta.env.VITE_RUNNER_URL;
  const eventSource = new EventSource(`${runnerUrl}/api/jobs/${jobId}/stream`);
  
  eventSource.onmessage = (event) => {
    const data = JSON.parse(event.data);
    callback({
      job_id: jobId,
      status: data.status,
      progress: data.progress || 0,
      logs: data.logs || [],
      started_at: data.started_at ? new Date(data.started_at) : undefined,
      completed_at: data.completed_at ? new Date(data.completed_at) : undefined,
    });
  };
  
  eventSource.onerror = () => {
    eventSource.close();
  };
  
  return () => {
    eventSource.close();
    unsubscribe();
  };
  */
  
  return unsubscribe;
}

/**
 * Get current job status
 * 
 * In production, this would query the database or API.
 */
export async function getStatus(jobId: string): Promise<JobExecutionUpdate | null> {
  // Placeholder - in production would query database/API
  return null;
}

/**
 * Get job logs
 * 
 * In production, this would query the database or API.
 */
export async function getLogs(jobId: string): Promise<string[]> {
  // Placeholder - in production would query database/API
  return [];
}

/**
 * Internal function to notify subscribers (called by executor)
 */
export function notifyUpdate(update: JobExecutionUpdate): void {
  subscriptions.notify(update.job_id, update);
}
