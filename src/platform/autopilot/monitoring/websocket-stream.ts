/**
 * WebSocket Stream
 * 
 * WebSocket alternative for real-time monitoring.
 * Optional implementation.
 */

/**
 * WebSocket stream manager (optional)
 */
export class WebSocketStream {
  /**
   * Create WebSocket connection for job monitoring
   */
  createConnection(url: string): WebSocket {
    return new WebSocket(url);
  }

  /**
   * Subscribe to job updates via WebSocket
   */
  subscribe(
    url: string,
    callbacks: {
      onStatus?: (status: string) => void;
      onProgress?: (progress: number) => void;
      onLogs?: (logs: string[]) => void;
      onError?: (error: Error) => void;
      onClose?: () => void;
    }
  ): () => void {
    const ws = this.createConnection(url);

    ws.onmessage = (event) => {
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

    ws.onerror = (error) => {
      if (callbacks.onError) {
        callbacks.onError(new Error('WebSocket error'));
      }
    };

    ws.onclose = () => {
      if (callbacks.onClose) {
        callbacks.onClose();
      }
    };

    // Return unsubscribe function
    return () => {
      ws.close();
    };
  }
}

