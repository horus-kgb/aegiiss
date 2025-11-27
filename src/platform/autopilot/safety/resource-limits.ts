/**
 * Resource Limits
 * 
 * Docker container resource limits configuration.
 */

import type { ResourceLimits } from '../types';

/**
 * Resource limits manager
 */
export class ResourceLimitsManager {
  /**
   * Get default resource limits
   */
  getDefaults(): ResourceLimits {
    return {
      cpus: '0.5',
      memory: '512m',
      timeout_seconds: 900, // 15 minutes
      network_egress: false,
    };
  }

  /**
   * Validate resource limits
   */
  validate(limits: ResourceLimits): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (limits.cpus) {
      const cpuValue = parseFloat(limits.cpus);
      if (isNaN(cpuValue) || cpuValue <= 0 || cpuValue > 8) {
        errors.push('CPU limit must be between 0.1 and 8');
      }
    }

    if (limits.memory) {
      const memoryMatch = limits.memory.match(/^(\d+)([kmg]?)$/i);
      if (!memoryMatch) {
        errors.push('Memory limit must be in format like "512m", "1g", etc.');
      }
    }

    if (limits.timeout_seconds) {
      if (limits.timeout_seconds <= 0 || limits.timeout_seconds > 3600) {
        errors.push('Timeout must be between 1 and 3600 seconds');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Merge with defaults
   */
  mergeWithDefaults(limits: Partial<ResourceLimits>): ResourceLimits {
    const defaults = this.getDefaults();
    return {
      ...defaults,
      ...limits,
    };
  }
}

