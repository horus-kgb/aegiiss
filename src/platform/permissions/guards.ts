/**
 * Access Guards
 * 
 * Access control guards for permission checks.
 */

import { hasCapability } from './capabilities';
import type { PlatformRole } from './roles';
import type { Capability } from './capabilities';

export interface UserContext {
  userId: string;
  role: PlatformRole;
  permissions?: string[];
}

/**
 * Check if user can access resource
 */
export function canAccess(
  user: UserContext,
  capability: Capability
): boolean {
  // Check role-based capability
  if (hasCapability(user.role, capability)) {
    return true;
  }

  // Check explicit permissions
  if (user.permissions?.includes(capability)) {
    return true;
  }

  // Check wildcard permissions
  if (user.permissions?.includes('*')) {
    return true;
  }

  return false;
}

/**
 * Check if user can perform action on resource
 */
export function canPerform(
  user: UserContext,
  resource: string,
  action: string
): boolean {
  const capability = `${resource}:${action}` as Capability;
  return canAccess(user, capability);
}

/**
 * Check if user owns resource
 */
export function ownsResource(
  user: UserContext,
  resourceUserId: string
): boolean {
  return user.userId === resourceUserId;
}

/**
 * Check if user can access resource (owns it or has permission)
 */
export function canAccessResource(
  user: UserContext,
  resourceUserId: string,
  capability: Capability
): boolean {
  // Owner always has access
  if (ownsResource(user, resourceUserId)) {
    return true;
  }

  // Check capability
  return canAccess(user, capability);
}

/**
 * Require capability (throws if not allowed)
 */
export function requireCapability(
  user: UserContext,
  capability: Capability
): void {
  if (!canAccess(user, capability)) {
    throw new Error(`Access denied: ${capability} required`);
  }
}

/**
 * Export guards
 */
export const guards = {
  canAccess,
  canPerform,
  ownsResource,
  canAccessResource,
  require: requireCapability,
};

