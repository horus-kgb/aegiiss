/**
 * Authentication Layer
 * 
 * Token management, session handling, signed actions, and authorization helpers.
 * This layer enhances but does not replace existing authentication logic.
 */

export * from './tokens';
export * from './sessions';
export * from './signed-actions';
export * from './authorization';

// Re-export types
export type {
  TokenPayload,
  TokenOptions,
  SessionData,
  SessionOptions,
  SignedAction,
  SignedActionPayload,
  AuthorizationContext,
  PermissionCheck,
} from './types';

