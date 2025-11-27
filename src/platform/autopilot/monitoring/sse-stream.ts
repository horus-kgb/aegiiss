/**
 * SSE Stream
 * 
 * Server-Sent Events for real-time log streaming.
 * Uses existing SSE infrastructure.
 */

/**
 * SSE stream manager for autopilot jobs
 */
export class SSEStream {
  /**
   * Create SSE stream for job monitoring
   * 
   * This uses the existing SSE endpoint from the runner API.
   */
  createStream(jobId: string, runnerUrl: string): EventSource {
    const url = `${runnerUrl.replace(/\/$/, '')}/api/jobs/${jobId}/stream`;
    return new EventSource(url);
  }

  /**
   * Subscribe to job updates via SSE
   */
  subscribe(
    jobId: string,
    runnerUrl: string,
    callbacks: {
      onStatus?: (status: string) => void;
      onProgress?: (progress: number) => void;
      onLogs?: (logs: string[]) => void;
      onError?: (error: Error) => void;
      onClose?: () => void;
    }
  ): () => void {
    const eventSource = this.createStream(jobId, runnerUrl);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.status && callbacks.onStatus) {
          callbacks.onStatus(data.status);
        }
        
        if (data.progress !== undefined && callbacks.onProgress) {
          callbacks.onProgress(data.progress);
        }
        
        if (data.logs && callbacks.onLogs) {
          const logLines = typeof data.logs === 'string' 
            ? data.logs.split('\n').filter((line: string) => line.trim())
            : Array.isArray(data.logs) 
              ? data.logs.filter((line: string) => line.trim())
              : [];
          callbacks.onLogs(logLines);
        }
      } catch (error) {
        if (callbacks.onError) {
          callbacks.onError(error as Error);
        }
      }
    };

    eventSource.addEventListener('status', (event: any) => {
      try {
        const data = JSON.parse(event.data);
        if (data.status && callbacks.onStatus) {
          callbacks.onStatus(data.status);
        }
        if (data.progress !== undefined && callbacks.onProgress) {
          callbacks.onProgress(data.progress);
        }
      } catch (error) {
        if (callbacks.onError) {
          callbacks.onError(error as Error);
        }
      }
    });

    eventSource.onerror = (error) => {
      if (callbacks.onError) {
        callbacks.onError(new Error('SSE connection error'));
      }
      eventSource.close();
      if (callbacks.onClose) {
        callbacks.onClose();
      }
    };

    // Return unsubscribe function
    return () => {
      eventSource.close();
    };
  }
}

