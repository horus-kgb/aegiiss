/**
 * Connection Manager
 * 
 * Manages SSE/WebSocket connections and connection state.
 */

/**
 * Connection state manager
 */
export class ConnectionManager {
  private connections: Map<string, { type: 'sse' | 'ws'; close: () => void }> = new Map();

  /**
   * Register a connection
   */
  register(jobId: string, type: 'sse' | 'ws', closeFn: () => void): void {
    // Close existing connection if any
    this.close(jobId);

    this.connections.set(jobId, { type, close: closeFn });
  }

  /**
   * Close a connection
   */
  close(jobId: string): void {
    const conn = this.connections.get(jobId);
    if (conn) {
      conn.close();
      this.connections.delete(jobId);
    }
  }

  /**
   * Close all connections
   */
  closeAll(): void {
    for (const [jobId] of this.connections) {
      this.close(jobId);
    }
  }

  /**
   * Check if connection exists
   */
  hasConnection(jobId: string): boolean {
    return this.connections.has(jobId);
  }

  /**
   * Get connection type
   */
  getConnectionType(jobId: string): 'sse' | 'ws' | null {
    const conn = this.connections.get(jobId);
    return conn?.type || null;
  }

  /**
   * Get all active connections
   */
  getActiveConnections(): string[] {
    return Array.from(this.connections.keys());
  }
}

