/**
 * Role Definitions
 * 
 * Platform role definitions and role hierarchy.
 */

export type PlatformRole = 'admin' | 'red' | 'blue' | 'purple' | 'viewer';

export interface RoleDefinition {
  role: PlatformRole;
  displayName: string;
  description: string;
  capabilities: string[];
  inherits?: PlatformRole[];
}

/**
 * Role definitions
 */
export const roleDefinitions: Record<PlatformRole, RoleDefinition> = {
  admin: {
    role: 'admin',
    displayName: 'Administrator',
    description: 'Full system access',
    capabilities: ['*'], // All capabilities
  },
  red: {
    role: 'red',
    displayName: 'Red Team',
    description: 'Offensive security tools access',
    capabilities: [
      'tool:execute:offensive',
      'tool:view:offensive',
      'job:create',
      'job:view',
      'finding:view',
    ],
  },
  blue: {
    role: 'blue',
    displayName: 'Blue Team',
    description: 'Defensive security tools access',
    capabilities: [
      'tool:execute:defensive',
      'tool:view:defensive',
      'job:create',
      'job:view',
      'finding:view',
    ],
  },
  purple: {
    role: 'purple',
    displayName: 'Purple Team',
    description: 'Both offensive and defensive tools access',
    capabilities: [
      'tool:execute:offensive',
      'tool:execute:defensive',
      'tool:view:offensive',
      'tool:view:defensive',
      'job:create',
      'job:view',
      'finding:view',
    ],
  },
  viewer: {
    role: 'viewer',
    displayName: 'Viewer',
    description: 'Read-only access',
    capabilities: [
      'tool:view:offensive',
      'tool:view:defensive',
      'job:view',
      'finding:view',
    ],
  },
};

/**
 * Get role definition
 */
export function getRoleDefinition(role: PlatformRole): RoleDefinition {
  return roleDefinitions[role];
}

/**
 * Get all roles
 */
export function getAllRoles(): RoleDefinition[] {
  return Object.values(roleDefinitions);
}

/**
 * Check if role exists
 */
export function isValidRole(role: string): role is PlatformRole {
  return role in roleDefinitions;
}

/**
 * Get role capabilities
 */
export function getRoleCapabilities(role: PlatformRole): string[] {
  const definition = roleDefinitions[role];
  if (!definition) {
    return [];
  }

  // Admin has all capabilities
  if (definition.capabilities.includes('*')) {
    return ['*'];
  }

  // Merge with inherited roles
  const capabilities = new Set(definition.capabilities);
  if (definition.inherits) {
    for (const inheritedRole of definition.inherits) {
      const inheritedCapabilities = getRoleCapabilities(inheritedRole);
      for (const cap of inheritedCapabilities) {
        capabilities.add(cap);
      }
    }
  }

  return Array.from(capabilities);
}

/**
 * Export roles
 */
export const roles = {
  definitions: roleDefinitions,
  get: getRoleDefinition,
  getAll: getAllRoles,
  isValid: isValidRole,
  getCapabilities: getRoleCapabilities,
};

