/**
 * SSE Wrapper
 * 
 * Server-Sent Events wrapper for real-time updates.
 * Does not modify existing job SSE streams.
 */

type SSEHandler = (data: unknown) => void;

class SSEManager {
  private connections = new Map<string, EventSource>();
  private handlers = new Map<string, Set<SSEHandler>>();

  /**
   * Subscribe to SSE stream
   */
  subscribe(
    channel: string,
    url: string,
    handler: SSEHandler
  ): () => void {
    // Close existing connection if any
    this.unsubscribe(channel);

    const eventSource = new EventSource(url);
    this.connections.set(channel, eventSource);

    if (!this.handlers.has(channel)) {
      this.handlers.set(channel, new Set());
    }
    this.handlers.get(channel)!.add(handler);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        for (const h of this.handlers.get(channel)!) {
          h(data);
        }
      } catch (error) {
        console.error(`Error parsing SSE data for ${channel}:`, error);
      }
    };

    eventSource.onerror = (error) => {
      console.error(`SSE error for ${channel}:`, error);
    };

    // Return unsubscribe function
    return () => this.unsubscribe(channel);
  }

  /**
   * Unsubscribe from SSE stream
   */
  unsubscribe(channel: string): void {
    const connection = this.connections.get(channel);
    if (connection) {
      connection.close();
      this.connections.delete(channel);
    }
    this.handlers.delete(channel);
  }

  /**
   * Get connection state
   */
  getConnectionState(channel: string): 'connected' | 'disconnected' | 'unknown' {
    const connection = this.connections.get(channel);
    if (!connection) {
      return 'unknown';
    }
    return connection.readyState === EventSource.OPEN ? 'connected' : 'disconnected';
  }

  /**
   * Close all connections
   */
  closeAll(): void {
    for (const channel of this.connections.keys()) {
      this.unsubscribe(channel);
    }
  }
}

/**
 * Global SSE manager instance
 */
export const sseManager = new SSEManager();

/**
 * Subscribe to SSE stream
 */
export function subscribe(
  channel: string,
  url: string,
  handler: SSEHandler
): () => void {
  return sseManager.subscribe(channel, url, handler);
}

/**
 * Unsubscribe from SSE stream
 */
export function unsubscribe(channel: string): void {
  sseManager.unsubscribe(channel);
}

/**
 * Get connection state
 */
export function getConnectionState(
  channel: string
): 'connected' | 'disconnected' | 'unknown' {
  return sseManager.getConnectionState(channel);
}

/**
 * Export SSE manager
 */
export const sse = {
  subscribe,
  unsubscribe,
  getConnectionState,
  closeAll: () => sseManager.closeAll(),
};

