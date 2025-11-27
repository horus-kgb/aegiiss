/**
 * Session Helpers
 * 
 * Session creation, validation, and timeout handling.
 * Complements but does not replace Supabase sessions.
 */

import type { SessionData, SessionOptions } from './types';

const DEFAULT_TIMEOUT = 30 * 60 * 1000; // 30 minutes
const DEFAULT_REFRESH_THRESHOLD = 5 * 60 * 1000; // 5 minutes
const DEFAULT_MAX_AGE = 24 * 60 * 60 * 1000; // 24 hours

const sessionStore = new Map<string, SessionData>();

/**
 * Create a platform session
 */
export function createSession(
  userId: string,
  options: SessionOptions = {}
): SessionData {
  const {
    timeout = DEFAULT_TIMEOUT,
    maxAge = DEFAULT_MAX_AGE,
  } = options;

  const now = Date.now();
  const expiresAt = Math.min(now + timeout, now + maxAge);

  const session: SessionData = {
    userId,
    createdAt: now,
    expiresAt,
    metadata: {},
  };

  sessionStore.set(userId, session);
  return session;
}

/**
 * Get a session
 */
export function getSession(userId: string): SessionData | null {
  const session = sessionStore.get(userId);
  if (!session) {
    return null;
  }

  // Check if expired
  if (session.expiresAt < Date.now()) {
    sessionStore.delete(userId);
    return null;
  }

  return session;
}

/**
 * Validate a session
 */
export function validateSession(
  userId: string,
  options: SessionOptions = {}
): boolean {
  const session = getSession(userId);
  if (!session) {
    return false;
  }

  const { refreshThreshold = DEFAULT_REFRESH_THRESHOLD } = options;
  const timeUntilExpiry = session.expiresAt - Date.now();

  // Auto-refresh if within threshold
  if (timeUntilExpiry < refreshThreshold && timeUntilExpiry > 0) {
    refreshSession(userId, options);
  }

  return true;
}

/**
 * Refresh a session
 */
export function refreshSession(
  userId: string,
  options: SessionOptions = {}
): SessionData | null {
  const session = getSession(userId);
  if (!session) {
    return null;
  }

  const {
    timeout = DEFAULT_TIMEOUT,
    maxAge = DEFAULT_MAX_AGE,
  } = options;

  const now = Date.now();
  const newExpiresAt = Math.min(now + timeout, session.createdAt + maxAge);

  const refreshedSession: SessionData = {
    ...session,
    expiresAt: newExpiresAt,
  };

  sessionStore.set(userId, refreshedSession);
  return refreshedSession;
}

/**
 * Destroy a session
 */
export function destroySession(userId: string): boolean {
  return sessionStore.delete(userId);
}

/**
 * Get all active sessions (for admin/debugging)
 */
export function getAllSessions(): SessionData[] {
  const now = Date.now();
  const active: SessionData[] = [];

  for (const [userId, session] of sessionStore.entries()) {
    if (session.expiresAt >= now) {
      active.push(session);
    } else {
      sessionStore.delete(userId);
    }
  }

  return active;
}

/**
 * Clean up expired sessions
 */
export function cleanupExpiredSessions(): number {
  const now = Date.now();
  let cleaned = 0;

  for (const [userId, session] of sessionStore.entries()) {
    if (session.expiresAt < now) {
      sessionStore.delete(userId);
      cleaned++;
    }
  }

  return cleaned;
}

// Auto-cleanup every 5 minutes
if (typeof window !== 'undefined') {
  setInterval(cleanupExpiredSessions, 5 * 60 * 1000);
}

