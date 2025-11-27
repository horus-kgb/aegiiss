/**
 * Docker Executor
 * 
 * Wrapper around existing Docker execution system.
 * Does not modify existing execution logic.
 */

/**
 * Docker executor wrapper
 * 
 * This is a placeholder that would integrate with existing docker.ts
 * The actual execution is handled by the existing runner system.
 */
export class DockerExecutor {
  /**
   * Execute container (delegates to existing system)
   * 
   * Note: This is a wrapper. Actual execution happens via the runner API.
   */
  async execute(config: {
    tool: string;
    engagement_id: string;
    parameters: Record<string, unknown>;
    resource_limits?: {
      cpus?: string;
      memory?: string;
      timeout_seconds?: number;
    };
  }): Promise<{
    job_id: string;
    status: 'queued';
  }> {
    // This would call the existing runner API
    // The actual Docker execution is handled by runner/src/docker.ts
    // We don't modify that, we just use it
    
    const runnerUrl = process.env.VITE_RUNNER_URL || process.env.RUNNER_URL;
    if (!runnerUrl) {
      throw new Error('Runner URL not configured');
    }

    const response = await fetch(`${runnerUrl.replace(/\/$/, '')}/api/tools/${config.tool}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        engagement_id: config.engagement_id,
        target: config.parameters.target || config.parameters.domain || config.parameters.url,
        parameters: config.parameters,
        resource_limits: config.resource_limits,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(`Docker execution failed: ${error.error || error.message || 'Unknown error'}`);
    }

    const result = await response.json();
    
    return {
      job_id: result.jobId || result.id,
      status: 'queued',
    };
  }
}

