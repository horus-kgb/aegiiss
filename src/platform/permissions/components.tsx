/**
 * Component-Level Access Helpers
 * 
 * React components for access control.
 */

import type { ReactNode } from 'react';
import { guards } from './guards';
import type { UserContext } from './guards';
import type { Capability } from './capabilities';

interface ProtectedProps {
  user: UserContext;
  capability: Capability;
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Protected component - only renders children if user has capability
 */
export function Protected({
  user,
  capability,
  children,
  fallback = null,
}: ProtectedProps): ReactNode {
  if (guards.canAccess(user, capability)) {
    return <>{children}</>;
  }
  return <>{fallback}</>;
}

interface RequireCapabilityProps {
  user: UserContext;
  capability: Capability;
  children: ReactNode;
  error?: ReactNode;
}

/**
 * RequireCapability component - throws error if user doesn't have capability
 */
export function RequireCapability({
  user,
  capability,
  children,
  error,
}: RequireCapabilityProps): ReactNode {
  if (!guards.canAccess(user, capability)) {
    if (error) {
      return <>{error}</>;
    }
    throw new Error(`Access denied: ${capability} required`);
  }
  return <>{children}</>;
}

/**
 * Export component helpers
 */
export const components = {
  Protected,
  RequireCapability,
};

