/**
 * Lab Mode Guard
 * 
 * Enforces lab mode requirements for destructive tools.
 */

/**
 * Lab mode guard for autopilot
 */
export class LabModeGuard {
  /**
   * Check if tool requires lab mode
   */
  async requiresLabMode(tool: string): Promise<boolean> {
    // This would check tool manifest from database
    // Placeholder - in production, query tools table
    
    const destructiveTools = ['sqlmap', 'metasploit', 'exploit'];
    return destructiveTools.some(dt => tool.toLowerCase().includes(dt));
  }

  /**
   * Check if lab mode is enabled for engagement
   */
  async isLabModeEnabled(engagementId: string): Promise<boolean> {
    // This would check engagement settings
    // Placeholder - in production, query engagements table
    
    return false; // Default to false for safety
  }

  /**
   * Validate lab mode requirement
   */
  async validate(
    tool: string,
    engagementId: string
  ): Promise<{
    allowed: boolean;
    reason?: string;
  }> {
    const requiresLab = await this.requiresLabMode(tool);
    
    if (!requiresLab) {
      return { allowed: true };
    }

    const labEnabled = await this.isLabModeEnabled(engagementId);
    
    if (!labEnabled) {
      return {
        allowed: false,
        reason: `Tool ${tool} requires lab mode, but lab mode is not enabled for this engagement`,
      };
    }

    return { allowed: true };
  }
}

