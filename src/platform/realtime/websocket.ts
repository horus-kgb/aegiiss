/**
 * WebSocket Broadcaster
 * 
 * WebSocket connection management and broadcasting.
 */

type WebSocketHandler = (data: unknown) => void;

class WebSocketManager {
  private connections = new Map<string, WebSocket>();
  private handlers = new Map<string, Set<WebSocketHandler>>();

  /**
   * Connect to WebSocket
   */
  connect(
    channel: string,
    url: string,
    options?: {
      protocols?: string | string[];
      onOpen?: () => void;
      onError?: (error: Event) => void;
      onClose?: () => void;
    }
  ): WebSocket | null {
    // Close existing connection if any
    this.disconnect(channel);

    try {
      const ws = new WebSocket(url, options?.protocols);
      this.connections.set(channel, ws);

      if (!this.handlers.has(channel)) {
        this.handlers.set(channel, new Set());
      }

      ws.onopen = () => {
        options?.onOpen?.();
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          for (const handler of this.handlers.get(channel)!) {
            handler(data);
          }
        } catch (error) {
          console.error(`Error parsing WebSocket data for ${channel}:`, error);
        }
      };

      ws.onerror = (error) => {
        console.error(`WebSocket error for ${channel}:`, error);
        options?.onError?.(error);
      };

      ws.onclose = () => {
        this.connections.delete(channel);
        options?.onClose?.();
      };

      return ws;
    } catch (error) {
      console.error(`Failed to connect WebSocket for ${channel}:`, error);
      return null;
    }
  }

  /**
   * Disconnect WebSocket
   */
  disconnect(channel: string): void {
    const ws = this.connections.get(channel);
    if (ws) {
      ws.close();
      this.connections.delete(channel);
    }
    this.handlers.delete(channel);
  }

  /**
   * Send message via WebSocket
   */
  send(channel: string, data: unknown): boolean {
    const ws = this.connections.get(channel);
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      return false;
    }

    try {
      ws.send(JSON.stringify(data));
      return true;
    } catch (error) {
      console.error(`Error sending WebSocket message for ${channel}:`, error);
      return false;
    }
  }

  /**
   * Subscribe to WebSocket messages
   */
  on(channel: string, handler: WebSocketHandler): () => void {
    if (!this.handlers.has(channel)) {
      this.handlers.set(channel, new Set());
    }
    this.handlers.get(channel)!.add(handler);

    return () => {
      const handlers = this.handlers.get(channel);
      if (handlers) {
        handlers.delete(handler);
        if (handlers.size === 0) {
          this.handlers.delete(channel);
        }
      }
    };
  }

  /**
   * Get connection state
   */
  getConnectionState(channel: string): 'connecting' | 'open' | 'closed' | 'unknown' {
    const ws = this.connections.get(channel);
    if (!ws) {
      return 'unknown';
    }

    switch (ws.readyState) {
      case WebSocket.CONNECTING:
        return 'connecting';
      case WebSocket.OPEN:
        return 'open';
      case WebSocket.CLOSED:
        return 'closed';
      default:
        return 'unknown';
    }
  }

  /**
   * Close all connections
   */
  closeAll(): void {
    for (const channel of this.connections.keys()) {
      this.disconnect(channel);
    }
  }
}

/**
 * Global WebSocket manager instance
 */
export const wsManager = new WebSocketManager();

/**
 * Connect to WebSocket
 */
export function connect(
  channel: string,
  url: string,
  options?: {
    protocols?: string | string[];
    onOpen?: () => void;
    onError?: (error: Event) => void;
    onClose?: () => void;
  }
): WebSocket | null {
  return wsManager.connect(channel, url, options);
}

/**
 * Disconnect WebSocket
 */
export function disconnect(channel: string): void {
  wsManager.disconnect(channel);
}

/**
 * Send message via WebSocket
 */
export function send(channel: string, data: unknown): boolean {
  return wsManager.send(channel, data);
}

/**
 * Subscribe to WebSocket messages
 */
export function on(channel: string, handler: WebSocketHandler): () => void {
  return wsManager.on(channel, handler);
}

/**
 * Get connection state
 */
export function getConnectionState(
  channel: string
): 'connecting' | 'open' | 'closed' | 'unknown' {
  return wsManager.getConnectionState(channel);
}

/**
 * Export WebSocket manager
 */
export const websocket = {
  connect,
  disconnect,
  send,
  on,
  getConnectionState,
  closeAll: () => wsManager.closeAll(),
};

