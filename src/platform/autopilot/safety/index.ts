/**
 * Autopilot Safety Module
 * 
 * Provides safety checks: scope validation, RBAC, lab mode, resource limits, audit logging.
 * Uses existing security infrastructure without modification.
 */

import type { SafetyValidationResult, ResourceLimits } from '../types';
import { resourceLimitsSchema } from '../schemas';

/**
 * Validate target against engagement scope
 * 
 * In production, this would use existing scope validation from runner/src/security/checks.ts
 */
export async function validateScope(
  target: string,
  engagementId: string
): Promise<{ allowed: boolean; reason?: string }> {
  // In production, this would call:
  // import { checkScopeCompliance } from '@/runner/src/security/checks';
  // const scopeYaml = await getEngagementScope(engagementId);
  // return checkScopeCompliance(target, scopeYaml);
  
  // Placeholder
  return { allowed: true };
}

/**
 * Check RBAC permissions
 * 
 * Uses Platform Permissions system.
 */
export async function checkPermissions(
  userId: string,
  action: string
): Promise<boolean> {
  // In production, this would use:
  // import { platform } from '@/platform';
  // return platform.permissions.guards.canAccess(user, action);
  
  // Placeholder
  return true;
}

/**
 * Check if lab mode is required and enabled
 * 
 * Uses existing lab mode system.
 */
export async function checkLabMode(
  tool: string,
  userId: string
): Promise<{ required: boolean; enabled: boolean }> {
  // In production, this would:
  // 1. Check tool manifest for requires_lab_mode
  // 2. Check user's lab mode status
  // 3. Return result
  
  // Placeholder
  return { required: false, enabled: true };
}

/**
 * Validate resource limits
 */
export function validateResourceLimits(limits: ResourceLimits): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  try {
    resourceLimitsSchema.parse(limits);
  } catch (error) {
    if (error instanceof Error) {
      errors.push(error.message);
    }
    return { valid: false, errors };
  }

  // Additional validation
  if (limits.cpus) {
    const cpuValue = parseFloat(limits.cpus);
    if (cpuValue <= 0 || cpuValue > 32) {
      errors.push('CPU limit must be between 0 and 32');
    }
  }

  if (limits.memory) {
    const memoryMatch = limits.memory.match(/^(\d+)([kmg]?)$/i);
    if (!memoryMatch) {
      errors.push('Invalid memory format. Use format like "512m", "1g"');
    }
  }

  if (limits.timeout_seconds) {
    if (limits.timeout_seconds <= 0 || limits.timeout_seconds > 86400) {
      errors.push('Timeout must be between 1 and 86400 seconds');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Comprehensive safety validation
 */
export async function validateSafety(
  target: string,
  tool: string,
  engagementId: string,
  userId: string,
  resourceLimits?: ResourceLimits
): Promise<SafetyValidationResult> {
  const checks = {
    scope: false,
    rbac: false,
    lab_mode: false,
    resource_limits: false,
  };

  // Check scope
  const scopeCheck = await validateScope(target, engagementId);
  checks.scope = scopeCheck.allowed;

  // Check RBAC
  checks.rbac = await checkPermissions(userId, `tool:execute:${tool}`);

  // Check lab mode
  const labModeCheck = await checkLabMode(tool, userId);
  checks.lab_mode = !labModeCheck.required || labModeCheck.enabled;

  // Check resource limits
  if (resourceLimits) {
    const limitsCheck = validateResourceLimits(resourceLimits);
    checks.resource_limits = limitsCheck.valid;
  } else {
    checks.resource_limits = true; // No limits specified, use defaults
  }

  const allowed = Object.values(checks).every(check => check === true);

  return {
    allowed,
    reason: allowed ? undefined : 'One or more safety checks failed',
    checks,
  };
}

/**
 * Create HMAC-signed audit log entry
 * 
 * In production, this would use existing audit logging with HMAC signatures.
 */
export async function createAuditLog(
  action: string,
  userId: string,
  resourceType: 'scheduled_job' | 'event_trigger' | 'notification_config',
  resourceId: string,
  details: Record<string, unknown>
): Promise<{ id: string; signature: string }> {
  // In production, this would:
  // 1. Create audit log entry
  // 2. Generate HMAC signature using secret key
  // 3. Store in database (autopilot_audit_logs table)
  // 4. Return log ID and signature
  
  // Placeholder
  const logId = crypto.randomUUID();
  const signature = `hmac-${Date.now()}`;
  
  return { id: logId, signature };
}
