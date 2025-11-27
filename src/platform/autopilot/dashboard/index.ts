/**
 * Autopilot Dashboard (Optional)
 * 
 * Developer tools for autopilot management.
 * Feature-flagged for production safety.
 */

/**
 * Check if dashboard is enabled
 */
export function isDashboardEnabled(): boolean {
  // Feature flag check
  const enabled = process.env.AUTOPILOT_DASHBOARD_ENABLED === 'true';
  const isDev = process.env.NODE_ENV === 'development';
  
  // Enable in dev or if explicitly enabled
  return enabled || isDev;
}

/**
 * Dashboard utilities (placeholder)
 * 
 * In production, this would provide React components and hooks
 * for the autopilot dashboard UI.
 */
export const dashboard = {
  isEnabled: isDashboardEnabled,
  
  /**
   * Get dashboard data
   */
  async getData() {
    if (!isDashboardEnabled()) {
      throw new Error('Dashboard is not enabled');
    }
    
    // Placeholder - would fetch scheduled jobs, triggers, etc.
    return {
      scheduledJobs: [],
      triggers: [],
      recentExecutions: [],
    };
  },
};

