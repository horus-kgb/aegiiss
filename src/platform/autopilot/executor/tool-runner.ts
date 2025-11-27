/**
 * Tool Runner
 * 
 * Orchestrates tool execution via existing job queue system.
 * Does not modify existing execution logic.
 */

import type { AutopilotContext } from '../types';
import { dockerExecutor } from './docker-executor';
import { outputParser } from './output-parser';

/**
 * Tool execution orchestrator
 */
export class ToolRunner {
  /**
   * Execute a tool automatically
   * 
   * This creates a job in the existing queue system without modifying it.
   */
  async execute(config: {
    tool: string;
    engagement_id: string;
    parameters: Record<string, unknown>;
    scheduled_job_id?: string;
    trigger_id?: string;
    user_id: string;
  }): Promise<{
    job_id: string;
    status: 'queued' | 'running' | 'completed' | 'failed';
  }> {
    const context: AutopilotContext = {
      scheduled_job_id: config.scheduled_job_id,
      trigger_id: config.trigger_id,
      user_id: config.user_id,
      engagement_id: config.engagement_id,
      timestamp: new Date(),
    };

    // Use existing job creation mechanism
    // This would call the existing API or use the existing job queue
    // For now, we'll create a job via the runner API
    
    const runnerUrl = process.env.VITE_RUNNER_URL || process.env.RUNNER_URL;
    if (!runnerUrl) {
      throw new Error('Runner URL not configured. Cannot execute tool.');
    }

    try {
      // Call existing runner API to create job
      const response = await fetch(`${runnerUrl.replace(/\/$/, '')}/api/tools/${config.tool}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          engagement_id: config.engagement_id,
          target: config.parameters.target || config.parameters.domain || config.parameters.url,
          parameters: config.parameters,
          // Include autopilot context for audit trail
          autopilot_context: context,
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(`Failed to create job: ${error.error || error.message || 'Unknown error'}`);
      }

      const result = await response.json();
      
      return {
        job_id: result.jobId || result.id,
        status: 'queued',
      };
    } catch (error) {
      console.error('Tool execution error:', error);
      throw error;
    }
  }

  /**
   * Wait for job completion
   */
  async waitForCompletion(
    jobId: string,
    timeoutMs: number = 3600000 // 1 hour default
  ): Promise<{
    status: 'completed' | 'failed' | 'cancelled' | 'timeout';
    exit_code?: number;
    logs: string[];
    findings_count?: number;
    artifacts_count?: number;
  }> {
    const startTime = Date.now();
    const pollInterval = 2000; // Poll every 2 seconds

    while (Date.now() - startTime < timeoutMs) {
      try {
        const runnerUrl = process.env.VITE_RUNNER_URL || process.env.RUNNER_URL;
        if (!runnerUrl) {
          throw new Error('Runner URL not configured');
        }

        const response = await fetch(`${runnerUrl.replace(/\/$/, '')}/api/jobs/${jobId}`);
        if (!response.ok) {
          throw new Error(`Failed to get job status: ${response.statusText}`);
        }

        const job = await response.json();
        
        if (job.status === 'completed' || job.status === 'failed' || job.status === 'cancelled') {
          return {
            status: job.status,
            exit_code: job.exit_code,
            logs: Array.isArray(job.logs) ? job.logs : (job.logs ? job.logs.split('\n') : []),
            findings_count: job.findings_count,
            artifacts_count: job.artifacts_count,
          };
        }

        // Wait before next poll
        await new Promise(resolve => setTimeout(resolve, pollInterval));
      } catch (error) {
        console.error('Error polling job status:', error);
        throw error;
      }
    }

    return {
      status: 'timeout',
      logs: [],
    };
  }
}

