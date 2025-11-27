/**
 * Presence System
 * 
 * User presence tracking and management.
 */

export type PresenceStatus = 'online' | 'away' | 'offline' | 'busy';

export interface Presence {
  userId: string;
  status: PresenceStatus;
  lastSeen: number;
  metadata?: Record<string, unknown>;
}

const presenceStore = new Map<string, Presence>();

/**
 * Set user presence
 */
export function setPresence(
  userId: string,
  status: PresenceStatus,
  metadata?: Record<string, unknown>
): void {
  const presence: Presence = {
    userId,
    status,
    lastSeen: Date.now(),
    metadata,
  };

  presenceStore.set(userId, presence);
}

/**
 * Get user presence
 */
export function getPresence(userId: string): Presence | null {
  return presenceStore.get(userId) || null;
}

/**
 * Get all online users
 */
export function getOnlineUsers(): Presence[] {
  return Array.from(presenceStore.values()).filter(
    (presence) => presence.status === 'online'
  );
}

/**
 * Get all users with presence
 */
export function getAllPresences(): Presence[] {
  return Array.from(presenceStore.values());
}

/**
 * Update last seen timestamp
 */
export function updateLastSeen(userId: string): void {
  const presence = presenceStore.get(userId);
  if (presence) {
    presence.lastSeen = Date.now();
    presenceStore.set(userId, presence);
  }
}

/**
 * Remove user presence
 */
export function removePresence(userId: string): boolean {
  return presenceStore.delete(userId);
}

/**
 * Check if user is online
 */
export function isOnline(userId: string): boolean {
  const presence = presenceStore.get(userId);
  if (!presence) {
    return false;
  }

  // Consider user offline if last seen > 5 minutes ago
  const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
  return presence.status === 'online' && presence.lastSeen > fiveMinutesAgo;
}

/**
 * Clean up stale presences
 */
export function cleanupStalePresences(): number {
  const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
  let cleaned = 0;

  for (const [userId, presence] of presenceStore.entries()) {
    if (presence.lastSeen < fiveMinutesAgo && presence.status === 'online') {
      presence.status = 'away';
      presenceStore.set(userId, presence);
      cleaned++;
    }
  }

  return cleaned;
}

// Auto-cleanup every minute
if (typeof window !== 'undefined') {
  setInterval(cleanupStalePresences, 60 * 1000);
}

/**
 * Export presence system
 */
export const presence = {
  set: setPresence,
  get: getPresence,
  getOnline: getOnlineUsers,
  getAll: getAllPresences,
  updateLastSeen,
  remove: removePresence,
  isOnline,
  cleanup: cleanupStalePresences,
};

