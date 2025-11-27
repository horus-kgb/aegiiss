/**
 * Authorization Helpers
 * 
 * Fine-grained authorization helpers for platform features.
 * Complements existing RBAC system.
 */

import type { AuthorizationContext, PermissionCheck } from './types';

/**
 * Check if user has permission
 */
export function hasPermission(
  context: AuthorizationContext,
  requiredPermission: string
): PermissionCheck {
  const { permissions = [], role } = context;

  // Admin has all permissions
  if (role === 'admin') {
    return { allowed: true };
  }

  // Check explicit permissions
  if (permissions.includes(requiredPermission)) {
    return { allowed: true };
  }

  // Check wildcard permissions
  const hasWildcard = permissions.some((perm) => {
    if (perm.endsWith('*')) {
      const prefix = perm.slice(0, -1);
      return requiredPermission.startsWith(prefix);
    }
    return false;
  });

  if (hasWildcard) {
    return { allowed: true };
  }

  return {
    allowed: false,
    reason: `Missing required permission: ${requiredPermission}`,
    requiredPermissions: [requiredPermission],
  };
}

/**
 * Check if user can perform action on resource
 */
export function canPerformAction(
  context: AuthorizationContext,
  action: string,
  resource?: string
): PermissionCheck {
  const permission = resource
    ? `${resource}:${action}`
    : `action:${action}`;

  return hasPermission(context, permission);
}

/**
 * Check multiple permissions (all must pass)
 */
export function hasAllPermissions(
  context: AuthorizationContext,
  requiredPermissions: string[]
): PermissionCheck {
  for (const permission of requiredPermissions) {
    const check = hasPermission(context, permission);
    if (!check.allowed) {
      return {
        allowed: false,
        reason: `Missing required permission: ${permission}`,
        requiredPermissions,
      };
    }
  }

  return { allowed: true };
}

/**
 * Check multiple permissions (any can pass)
 */
export function hasAnyPermission(
  context: AuthorizationContext,
  requiredPermissions: string[]
): PermissionCheck {
  for (const permission of requiredPermissions) {
    const check = hasPermission(context, permission);
    if (check.allowed) {
      return { allowed: true };
    }
  }

  return {
    allowed: false,
    reason: 'Missing all required permissions',
    requiredPermissions,
  };
}

/**
 * Check if user owns resource
 */
export function ownsResource(
  context: AuthorizationContext,
  resourceUserId: string
): boolean {
  return context.userId === resourceUserId;
}

/**
 * Check if user can access resource (owns it or has permission)
 */
export function canAccessResource(
  context: AuthorizationContext,
  resourceUserId: string,
  requiredPermission: string
): PermissionCheck {
  // Owner always has access
  if (ownsResource(context, resourceUserId)) {
    return { allowed: true };
  }

  // Check permission
  return hasPermission(context, requiredPermission);
}

