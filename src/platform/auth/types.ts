/**
 * Authentication Layer Types
 */

export interface TokenPayload {
  userId: string;
  email?: string;
  role?: string;
  permissions?: string[];
  iat?: number;
  exp?: number;
  [key: string]: unknown;
}

export interface TokenOptions {
  expiresIn?: number; // seconds
  issuer?: string;
  audience?: string;
  secret?: string;
}

export interface SessionData {
  userId: string;
  email?: string;
  role?: string;
  permissions?: string[];
  createdAt: number;
  expiresAt: number;
  metadata?: Record<string, unknown>;
}

export interface SessionOptions {
  timeout?: number; // milliseconds
  refreshThreshold?: number; // milliseconds before expiry to refresh
  maxAge?: number; // maximum session age
}

export interface SignedAction {
  action: string;
  userId: string;
  timestamp: number;
  signature: string;
  metadata?: Record<string, unknown>;
}

export interface SignedActionPayload {
  action: string;
  userId: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface AuthorizationContext {
  userId: string;
  role?: string;
  permissions?: string[];
  resource?: string;
  action?: string;
}

export interface PermissionCheck {
  allowed: boolean;
  reason?: string;
  requiredPermissions?: string[];
}

