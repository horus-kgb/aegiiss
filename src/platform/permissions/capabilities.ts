/**
 * Capability Maps
 * 
 * Permission capability mappings and checks.
 */

import { getRoleCapabilities } from './roles';
import type { PlatformRole } from './roles';

export type Capability =
  | 'tool:execute:offensive'
  | 'tool:execute:defensive'
  | 'tool:view:offensive'
  | 'tool:view:defensive'
  | 'job:create'
  | 'job:view'
  | 'job:control'
  | 'finding:view'
  | 'finding:create'
  | 'project:create'
  | 'project:view'
  | 'project:manage'
  | '*';

/**
 * Check if role has capability
 */
export function hasCapability(
  role: PlatformRole,
  capability: Capability
): boolean {
  const roleCapabilities = getRoleCapabilities(role);

  // Admin has all capabilities
  if (roleCapabilities.includes('*')) {
    return true;
  }

  // Exact match
  if (roleCapabilities.includes(capability)) {
    return true;
  }

  // Wildcard match
  if (capability.includes(':')) {
    const parts = capability.split(':');
    for (let i = parts.length; i > 0; i--) {
      const wildcard = parts.slice(0, i).join(':') + ':*';
      if (roleCapabilities.includes(wildcard as Capability)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Check if user has any of the capabilities
 */
export function hasAnyCapability(
  role: PlatformRole,
  capabilities: Capability[]
): boolean {
  return capabilities.some((cap) => hasCapability(role, cap));
}

/**
 * Check if user has all of the capabilities
 */
export function hasAllCapabilities(
  role: PlatformRole,
  capabilities: Capability[]
): boolean {
  return capabilities.every((cap) => hasCapability(role, cap));
}

/**
 * Get all capabilities for a role
 */
export function getCapabilities(role: PlatformRole): Capability[] {
  return getRoleCapabilities(role) as Capability[];
}

/**
 * Export capabilities
 */
export const capabilities = {
  has: hasCapability,
  hasAny: hasAnyCapability,
  hasAll: hasAllCapabilities,
  get: getCapabilities,
};

