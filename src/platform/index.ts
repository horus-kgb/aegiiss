/**
 * AEGIS Platform Core Layer
 * 
 * Enterprise-grade framework for authentication, data management,
 * event processing, real-time communication, permissions, and developer tooling.
 * 
 * All layers are independent and can be used separately.
 * Zero dependencies on existing codebase.
 */

// Layer 1: Authentication
export * as auth from './auth';

// Layer 2: User Profile & Preferences
export * as user from './user';

// Layer 3: Core Data Layer
export * as db from './db';

// Layer 4: Actions System
export * as actions from './actions';

// Layer 5: Realtime Layer
export * as realtime from './realtime';

// Layer 6: Permissions Layer
export * as permissions from './permissions';

// Layer 7: Developer Tools (dev mode only)
export * as devtools from './devtools';

// Layer 8: Autopilot (optional, feature-flagged)
export * as autopilot from './autopilot';

/**
 * Platform instance - unified access to all layers
 */
import * as authModule from './auth';
import * as userModule from './user';
import * as dbModule from './db';
import * as actionsModule from './actions';
import * as realtimeModule from './realtime';
import * as permissionsModule from './permissions';
import * as devtoolsModule from './devtools';
import * as autopilotModule from './autopilot';

export const platform = {
  auth: authModule,
  user: userModule,
  db: dbModule,
  actions: actionsModule,
  realtime: realtimeModule,
  permissions: permissionsModule,
  devtools: devtoolsModule,
  autopilot: autopilotModule,
} as const;

