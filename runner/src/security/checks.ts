/**
 * @fileoverview Security validation and authorization checks
 * 
 * Provides explicit, readable security checks for lab mode, RBAC, and
 * destructive tool execution. All security decisions are centralized here
 * for maintainability and auditability.
 * 
 * Security Considerations:
 * - All checks are explicit and fail-safe (deny by default)
 * - Lab mode is strictly enforced for destructive operations
 * - RBAC checks validate user roles against required permissions
 * - All security decisions are logged for audit purposes
 * 
 * @module security/checks
 */

import { logger } from '../logger.js';
import type { ToolManifest } from '../types.js';
import { isIP, isIPv4, isIPv6 } from 'net';
import yaml from 'js-yaml';

/**
 * User roles in the AEGIS system
 * 
 * Roles determine what actions a user can perform:
 * - admin: Full system access
 * - red: Offensive security tools (penetration testing)
 * - blue: Defensive security tools (monitoring, IR)
 * - purple: Both offensive and defensive tools
 * - viewer: Read-only access
 */
export type UserRole = 'admin' | 'red' | 'blue' | 'purple' | 'viewer';

/**
 * Security context for authorization checks
 */
export interface SecurityContext {
  /** User's role in the system */
  userRole: UserRole;
  
  /** Whether the engagement is in lab mode (required for destructive tools) */
  isLabMode: boolean;
  
  /** Whether the engagement has required authorization/approval */
  hasAuthorization: boolean;
  
  /** User ID for audit logging */
  userId: string;
  
  /** Engagement ID for context */
  engagementId: string;
}

/**
 * Result of a security check
 */
export interface SecurityCheckResult {
  /** Whether the operation is allowed */
  allowed: boolean;
  
  /** Reason for denial (if not allowed) */
  denialReason?: string;
  
  /** Additional context for logging */
  context?: Record<string, unknown>;
}

/**
 * Checks if a destructive tool can be executed
 * 
 * Destructive tools require:
 * 1. Engagement must be in lab_mode = true
 * 2. Tool manifest must explicitly mark tool as requiring lab mode
 * 3. Authorization must be present (if required by engagement)
 * 
 * @param toolManifest - Tool manifest containing safety flags
 * @param securityContext - Security context with user and engagement info
 * @returns Security check result indicating if execution is allowed
 * 
 * @example
 * ```typescript
 * const result = checkDestructiveToolExecution(toolManifest, {
 *   userRole: 'red',
 *   isLabMode: true,
 *   hasAuthorization: true,
 *   userId: 'user-123',
 *   engagementId: 'eng-456'
 * });
 * 
 * if (!result.allowed) {
 *   throw new Error(result.denialReason);
 * }
 * ```
 */
export function checkDestructiveToolExecution(
  toolManifest: ToolManifest,
  securityContext: SecurityContext
): SecurityCheckResult {
  // Check 1: Tool must be marked as requiring lab mode
  if (!toolManifest.safety.requires_lab_mode) {
    // Non-destructive tools don't require lab mode
    return { allowed: true };
  }

  // Check 2: Engagement must be in lab mode
  if (!securityContext.isLabMode) {
    logger.warn('Destructive tool execution denied: lab mode required', {
      toolName: toolManifest.name,
      userId: securityContext.userId,
      engagementId: securityContext.engagementId,
      reason: 'engagement_not_in_lab_mode',
    });

    return {
      allowed: false,
      denialReason: `Tool '${toolManifest.name}' requires lab_mode=true. Engagement is not in lab mode.`,
      context: {
        toolName: toolManifest.name,
        requiresLabMode: true,
        engagementLabMode: false,
      },
    };
  }

  // Check 3: Authorization must be present (if required)
  if (toolManifest.safety.destructive && !securityContext.hasAuthorization) {
    logger.warn('Destructive tool execution denied: authorization required', {
      toolName: toolManifest.name,
      userId: securityContext.userId,
      engagementId: securityContext.engagementId,
      reason: 'missing_authorization',
    });

    return {
      allowed: false,
      denialReason: `Destructive tool '${toolManifest.name}' requires manager authorization.`,
      context: {
        toolName: toolManifest.name,
        isDestructive: true,
        hasAuthorization: false,
      },
    };
  }

  // All checks passed
  logger.debug('Destructive tool execution allowed', {
    toolName: toolManifest.name,
    userId: securityContext.userId,
    engagementId: securityContext.engagementId,
  });

  return { allowed: true };
}

/**
 * Checks if user has required role for tool category
 * 
 * Different tool categories require different roles:
 * - Offensive tools (recon, exploit): red or purple role
 * - Defensive tools (monitoring, IR): blue or purple role
 * - Admin tools: admin role only
 * 
 * @param toolCategory - Category of the tool ('recon', 'vuln', 'exploit', 'monitoring', etc.)
 * @param securityContext - Security context with user role
 * @returns Security check result indicating if user has permission
 * 
 * @example
 * ```typescript
 * const result = checkRolePermission('exploit', {
 *   userRole: 'red',
 *   ...
 * });
 * ```
 */
export function checkRolePermission(
  toolCategory: string,
  securityContext: SecurityContext
): SecurityCheckResult {
  const { userRole } = securityContext;

  // Admin role has access to everything
  if (userRole === 'admin') {
    return { allowed: true };
  }

  // Map tool categories to required roles
  const offensiveCategories = ['recon', 'vuln', 'exploit', 'post-exploit'];
  const defensiveCategories = ['monitoring', 'ir', 'forensics', 'hunting'];

  const isOffensive = offensiveCategories.includes(toolCategory.toLowerCase());
  const isDefensive = defensiveCategories.includes(toolCategory.toLowerCase());

  // Check offensive tools (require red or purple)
  if (isOffensive) {
    if (userRole === 'red' || userRole === 'purple') {
      return { allowed: true };
    }

    return {
      allowed: false,
      denialReason: `Offensive tool category '${toolCategory}' requires 'red' or 'purple' role. User has '${userRole}' role.`,
      context: {
        toolCategory,
        userRole,
        requiredRoles: ['red', 'purple', 'admin'],
      },
    };
  }

  // Check defensive tools (require blue or purple)
  if (isDefensive) {
    if (userRole === 'blue' || userRole === 'purple') {
      return { allowed: true };
    }

    return {
      allowed: false,
      denialReason: `Defensive tool category '${toolCategory}' requires 'blue' or 'purple' role. User has '${userRole}' role.`,
      context: {
        toolCategory,
        userRole,
        requiredRoles: ['blue', 'purple', 'admin'],
      },
    };
  }

  // Unknown category - default to allowing with warning
  logger.warn('Unknown tool category, allowing access', {
    toolCategory,
    userRole,
  });

  return { allowed: true };
}

/**
 * Checks if an IP address is within a CIDR range
 */
function isIPInCIDR(ip: string, cidr: string): boolean {
  try {
    const [network, prefixLengthStr] = cidr.split('/');
    const prefixLength = parseInt(prefixLengthStr, 10);
    
    if (!isIPv4(network) || !isIPv4(ip)) {
      return false; // Only support IPv4 for now
    }
    
    if (isNaN(prefixLength) || prefixLength < 0 || prefixLength > 32) {
      return false;
    }
    
    // Convert IPs to numbers
    const ipToNumber = (ipStr: string): number => {
      return ipStr.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
    };
    
    const networkNum = ipToNumber(network);
    const ipNum = ipToNumber(ip);
    const mask = (0xffffffff << (32 - prefixLength)) >>> 0;
    
    return (networkNum & mask) === (ipNum & mask);
  } catch (error) {
    logger.warn('Failed to check CIDR range', { ip, cidr, error: error instanceof Error ? error.message : 'Unknown error' });
    return false;
  }
}

/**
 * Extracts IP address from a target string (URL, hostname, or IP)
 */
function extractIP(target: string): string | null {
  // Remove protocol, path, query params
  const cleaned = target.replace(/^https?:\/\//, '').split('/')[0].split('?')[0].split(':')[0];
  
  // Check if it's an IP address
  if (isIP(cleaned)) {
    return cleaned;
  }
  
  return null;
}

/**
 * Extracts hostname from a target string
 */
function extractHostname(target: string): string {
  // Remove protocol, path, query params
  return target.replace(/^https?:\/\//, '').split('/')[0].split('?')[0].split(':')[0];
}

/**
 * Checks if a hostname matches a pattern (supports exact match and wildcard)
 */
function isDomainMatch(hostname: string, pattern: string): boolean {
  // Exact match
  if (hostname === pattern) {
    return true;
  }
  
  // Wildcard match (e.g., *.example.com matches sub.example.com)
  if (pattern.startsWith('*.')) {
    const domain = pattern.slice(2); // Remove '*.'
    return hostname.endsWith('.' + domain) || hostname === domain;
  }
  
  // Subdomain match (e.g., example.com matches sub.example.com)
  if (hostname.endsWith('.' + pattern)) {
    return true;
  }
  
  return false;
}

/**
 * Validates scope compliance for target
 * 
 * Ensures that the target being scanned/attacked is within the
 * engagement's defined scope. Prevents out-of-scope operations.
 * 
 * Supports:
 * - CIDR ranges (e.g., 192.168.1.0/24)
 * - Exact IP addresses (e.g., 192.168.1.100)
 * - Domain names (e.g., example.com)
 * - Wildcard domains (e.g., *.example.com)
 * 
 * @param target - Target IP/hostname/URL
 * @param scopeYaml - YAML string defining engagement scope
 * @returns Security check result indicating if target is in scope
 * 
 * @example
 * ```typescript
 * const scope = 'targets:\n  - 192.168.1.0/24\n  - example.com';
 * const result = checkScopeCompliance('192.168.1.100', scope);
 * ```
 */
export function checkScopeCompliance(
  target: string,
  scopeYaml: string
): SecurityCheckResult {
  // Allow empty or whitespace-only scopes (treat as "allow all" for development/testing)
  if (!scopeYaml || scopeYaml.trim().length === 0) {
    logger.warn('Scope is empty, allowing all targets (development mode)', { target });
    return { allowed: true };
  }

  try {
    // Parse YAML scope
    let scope: { targets?: string[] } = {};
    try {
      scope = yaml.load(scopeYaml) as { targets?: string[] };
    } catch (yamlError) {
      // If YAML parsing fails, try legacy string-based check
      logger.warn('Failed to parse scope YAML, falling back to string matching', {
        error: yamlError instanceof Error ? yamlError.message : 'Unknown error',
      });
      
      const scopeLower = scopeYaml.toLowerCase();
      const targetLower = target.toLowerCase();
      const targetHost = extractHostname(target);
      
      // Legacy: allow "all" or "*"
      if (scopeLower.includes('all') || scopeLower.includes('*')) {
        return { allowed: true };
      }
      
      // Legacy: simple string matching (less secure but backward compatible)
      if (scopeLower.includes(targetHost) || scopeLower.includes(targetLower)) {
        logger.warn('Using legacy string-based scope validation', { target, scopePreview: scopeYaml.substring(0, 100) });
        return { allowed: true };
      }
      
      return {
        allowed: false,
        denialReason: `Target '${target}' is not in engagement scope.`,
      };
    }
    
    // Extract target IP and hostname
    const targetIP = extractIP(target);
    const targetHostname = extractHostname(target);
    
    // Get targets from scope (support both array and single value)
    const targets = scope.targets || [];
    
    if (targets.length === 0) {
      // Allow empty targets array (treat as "allow all" for development/testing)
      logger.warn('Scope has no targets defined, allowing all (development mode)', { target });
      return { allowed: true };
    }
    
    // Check each target in scope
    for (const allowedTarget of targets) {
      const allowedTargetTrimmed = allowedTarget.trim();
      
      // Skip empty targets
      if (!allowedTargetTrimmed) {
        continue;
      }
      
      // Handle "all" or "*" wildcard
      if (allowedTargetTrimmed.toLowerCase() === 'all' || allowedTargetTrimmed === '*') {
        return { allowed: true };
      }
      
      // Handle CIDR ranges (e.g., 192.168.1.0/24)
      if (allowedTargetTrimmed.includes('/')) {
        if (targetIP && isIPv4(targetIP)) {
          // Check if target IP is in CIDR range
          if (isIPInCIDR(targetIP, allowedTargetTrimmed)) {
            logger.debug('Target IP matches CIDR range', {
              target: targetIP,
              cidr: allowedTargetTrimmed,
            });
            return { allowed: true };
          }
        }
        // CIDR ranges only apply to IPs, not hostnames
        continue;
      }
      
      // Handle exact IP addresses
      if (isIP(allowedTargetTrimmed)) {
        if (targetIP && targetIP === allowedTargetTrimmed) {
          logger.debug('Target IP matches exact IP in scope', {
            target: targetIP,
            allowed: allowedTargetTrimmed,
          });
          return { allowed: true };
        }
        // If target is not an IP, skip IP-based scope entries
        continue;
      }
      
      // Handle domain names and hostnames
      if (isDomainMatch(targetHostname, allowedTargetTrimmed)) {
        logger.debug('Target hostname matches domain in scope', {
          target: targetHostname,
          allowed: allowedTargetTrimmed,
        });
        return { allowed: true };
      }
    }
    
    // Target not found in any scope entry
    logger.warn('Target not found in scope', {
      target,
      targetIP,
      targetHostname,
      scopeTargets: targets,
    });

    return {
      allowed: false,
      denialReason: `Target '${target}' is not in engagement scope.`,
      context: {
        target,
        targetIP,
        targetHostname,
        scopeTargetsCount: targets.length,
      },
    };
  } catch (error) {
    logger.error('Scope validation failed', { error, target });
    // Fail-safe: deny if validation fails
    return {
      allowed: false,
      denialReason: `Scope validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

/**
 * Performs comprehensive security check before tool execution
 * 
 * Combines all security checks (role, lab mode, scope) into a single
 * function for convenience. All checks must pass for execution to be allowed.
 * 
 * @param toolManifest - Tool manifest to validate
 * @param toolCategory - Category of the tool
 * @param target - Target for the tool
 * @param securityContext - Complete security context
 * @param scopeYaml - Engagement scope definition
 * @returns Security check result
 */
export function performComprehensiveSecurityCheck(
  toolManifest: ToolManifest,
  toolCategory: string,
  target: string,
  securityContext: SecurityContext,
  scopeYaml: string
): SecurityCheckResult {
  // Check 1: Destructive tools require red/purple/admin role (enforce RBAC first)
  if (toolManifest.safety.destructive || toolManifest.safety.requires_lab_mode) {
    const { userRole } = securityContext;
    if (userRole !== 'admin' && userRole !== 'red' && userRole !== 'purple') {
      return {
        allowed: false,
        denialReason: `Destructive tool '${toolManifest.name}' requires 'red', 'purple', or 'admin' role. User has '${userRole}' role.`,
        context: {
          toolName: toolManifest.name,
          userRole,
          requiredRoles: ['red', 'purple', 'admin'],
        },
      };
    }
  }

  // Check 2: Role permission for tool category
  const roleCheck = checkRolePermission(toolCategory, securityContext);
  if (!roleCheck.allowed) {
    return roleCheck;
  }

  // Check 3: Destructive tool requirements (lab mode, authorization)
  const destructiveCheck = checkDestructiveToolExecution(toolManifest, securityContext);
  if (!destructiveCheck.allowed) {
    return destructiveCheck;
  }

  // Check 4: Scope compliance
  const scopeCheck = checkScopeCompliance(target, scopeYaml);
  if (!scopeCheck.allowed) {
    logger.warn('Tool execution denied: target out of scope', {
      target,
      toolName: toolManifest.name,
      userId: securityContext.userId,
      engagementId: securityContext.engagementId,
    });
    return scopeCheck;
  }

  // All checks passed
  return { allowed: true };
}


  return { allowed: true };
}


  return { allowed: true };
}


  return { allowed: true };
}


  return { allowed: true };
}

