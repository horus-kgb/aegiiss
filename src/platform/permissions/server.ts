/**
 * Server-Side Authorization Helpers
 * 
 * Server-side authorization helpers for API routes and server functions.
 */

import { guards } from './guards';
import type { UserContext } from './guards';
import type { Capability } from './capabilities';

/**
 * Middleware to check capability
 */
export function requireCapabilityMiddleware(
  user: UserContext,
  capability: Capability
): void {
  guards.requireCapability(user, capability);
}

/**
 * Middleware to check if user owns resource
 */
export function requireOwnership(
  user: UserContext,
  resourceUserId: string
): void {
  if (!guards.ownsResource(user, resourceUserId)) {
    throw new Error('Access denied: resource ownership required');
  }
}

/**
 * Middleware to check resource access
 */
export function requireResourceAccess(
  user: UserContext,
  resourceUserId: string,
  capability: Capability
): void {
  if (!guards.canAccessResource(user, resourceUserId, capability)) {
    throw new Error('Access denied: insufficient permissions');
  }
}

/**
 * Create authorization context from request
 */
export function createAuthContext(
  userId: string,
  role: string,
  permissions?: string[]
): UserContext {
  return {
    userId,
    role: role as UserContext['role'],
    permissions,
  };
}

/**
 * Export server helpers
 */
export const server = {
  requireCapability: requireCapabilityMiddleware,
  requireOwnership,
  requireResourceAccess,
  createContext: createAuthContext,
};

