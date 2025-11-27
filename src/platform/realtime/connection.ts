/**
 * Connection State Managers
 * 
 * Track and manage connection states for realtime features.
 */

export type ConnectionState = 'connected' | 'disconnected' | 'connecting' | 'error';

export interface ConnectionInfo {
  id: string;
  type: 'sse' | 'websocket';
  state: ConnectionState;
  url: string;
  connectedAt?: number;
  disconnectedAt?: number;
  error?: string;
}

const connections = new Map<string, ConnectionInfo>();

/**
 * Register connection
 */
export function registerConnection(
  id: string,
  type: 'sse' | 'websocket',
  url: string
): ConnectionInfo {
  const connection: ConnectionInfo = {
    id,
    type,
    state: 'connecting',
    url,
    connectedAt: Date.now(),
  };

  connections.set(id, connection);
  return connection;
}

/**
 * Update connection state
 */
export function updateConnectionState(
  id: string,
  state: ConnectionState,
  error?: string
): void {
  const connection = connections.get(id);
  if (!connection) {
    return;
  }

  connection.state = state;
  if (state === 'connected') {
    connection.connectedAt = Date.now();
    connection.error = undefined;
  } else if (state === 'disconnected' || state === 'error') {
    connection.disconnectedAt = Date.now();
    if (error) {
      connection.error = error;
    }
  }
}

/**
 * Get connection info
 */
export function getConnection(id: string): ConnectionInfo | null {
  return connections.get(id) || null;
}

/**
 * Get all connections
 */
export function getAllConnections(): ConnectionInfo[] {
  return Array.from(connections.values());
}

/**
 * Get connections by type
 */
export function getConnectionsByType(
  type: 'sse' | 'websocket'
): ConnectionInfo[] {
  return Array.from(connections.values()).filter((conn) => conn.type === type);
}

/**
 * Get active connections
 */
export function getActiveConnections(): ConnectionInfo[] {
  return Array.from(connections.values()).filter(
    (conn) => conn.state === 'connected'
  );
}

/**
 * Remove connection
 */
export function removeConnection(id: string): boolean {
  return connections.delete(id);
}

/**
 * Clean up stale connections
 */
export function cleanupStaleConnections(): number {
  const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
  let cleaned = 0;

  for (const [id, connection] of connections.entries()) {
    if (
      connection.state === 'disconnected' &&
      connection.disconnectedAt &&
      connection.disconnectedAt < fiveMinutesAgo
    ) {
      connections.delete(id);
      cleaned++;
    }
  }

  return cleaned;
}

// Auto-cleanup every 5 minutes
if (typeof window !== 'undefined') {
  setInterval(cleanupStaleConnections, 5 * 60 * 1000);
}

/**
 * Export connection manager
 */
export const connection = {
  register: registerConnection,
  updateState: updateConnectionState,
  get: getConnection,
  getAll: getAllConnections,
  getByType: getConnectionsByType,
  getActive: getActiveConnections,
  remove: removeConnection,
  cleanup: cleanupStaleConnections,
};

