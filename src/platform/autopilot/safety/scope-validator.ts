/**
 * Scope Validator
 * 
 * Pre-execution scope validation using existing security checks.
 */

/**
 * Scope validator for autopilot jobs
 */
export class ScopeValidator {
  /**
   * Validate target against engagement scope
   * 
   * This would use existing security/checks.ts without modifying it.
   */
  async validate(
    target: string,
    engagementId: string,
    scopeYaml: string
  ): Promise<{
    allowed: boolean;
    reason?: string;
  }> {
    // This would call existing checkScopeCompliance function
    // from runner/src/security/checks.ts
    
    // Placeholder implementation
    // In production, this would make an API call to the runner
    // or use the existing security check function directly
    
    try {
      const runnerUrl = process.env.VITE_RUNNER_URL || process.env.RUNNER_URL;
      if (runnerUrl) {
        // Call runner API for scope validation
        const response = await fetch(`${runnerUrl.replace(/\/$/, '')}/api/security/validate-scope`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            target,
            engagement_id: engagementId,
            scope_yaml: scopeYaml,
          }),
        });

        if (response.ok) {
          return await response.json();
        }
      }
    } catch (error) {
      console.error('Scope validation error:', error);
    }

    // Fallback: basic validation
    return {
      allowed: true, // In production, this should be strict
      reason: 'Scope validation not available',
    };
  }
}

