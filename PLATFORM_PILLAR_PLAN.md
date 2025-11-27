# AEGIS Platform Core Layer - Implementation Plan

## Directory Structure

```
src/platform/
├── index.ts                    # Main platform export
├── README.md                   # Platform overview
│
├── auth/                       # Layer 1: Authentication
│   ├── README.md
│   ├── index.ts
│   ├── tokens.ts              # Token helpers (JWT, refresh tokens)
│   ├── sessions.ts            # Session management helpers
│   ├── signed-actions.ts      # HMAC-signed action utilities
│   ├── middleware.ts          # Server-side middleware (for future use)
│   └── authorization.ts      # Authorization helpers
│
├── user/                       # Layer 2: User Profile & Preferences
│   ├── README.md
│   ├── index.ts
│   ├── schemas.ts             # Zod schemas for user data
│   ├── profile.ts             # Profile management
│   ├── preferences.ts         # User preferences
│   ├── notifications.ts       # Notification settings
│   └── tool-preferences.ts    # Tool-specific preferences
│
├── db/                         # Layer 3: Core Data Layer
│   ├── README.md
│   ├── index.ts
│   ├── schemas.ts             # Zod schemas for all data models
│   ├── types.ts               # TypeScript types
│   ├── adapters.ts            # Database adapters (Supabase abstraction)
│   ├── queries.ts             # Query helpers
│   ├── models/                # Versioned data models
│   │   ├── v1/
│   │   └── index.ts
│   └── mappers.ts             # Data mappers (DB ↔ Platform)
│
├── actions/                    # Layer 4: Actions System (Event Engine)
│   ├── README.md
│   ├── index.ts
│   ├── emitter.ts             # Action event emitter
│   ├── audit.ts               # Audit logger
│   ├── activity.ts             # Activity feed generator
│   ├── webhooks.ts            # Webhook dispatcher
│   └── bus.ts                 # Internal event bus
│
├── realtime/                   # Layer 5: Realtime Layer
│   ├── README.md
│   ├── index.ts
│   ├── sse.ts                 # SSE wrapper
│   ├── websocket.ts           # WebSocket broadcaster
│   ├── presence.ts            # Presence system
│   ├── subscriptions.ts       # Realtime subscription helpers
│   └── connection.ts          # Connection state managers
│
├── permissions/                # Layer 6: Permissions Layer
│   ├── README.md
│   ├── index.ts
│   ├── roles.ts               # Role definitions
│   ├── capabilities.ts        # Capability maps
│   ├── guards.ts              # Access guards
│   ├── components.ts          # Component-level access helpers
│   └── server.ts              # Server-side authorization helpers
│
└── devtools/                   # Layer 7: Developer Tools
    ├── README.md
    ├── index.ts
    ├── api-inspector.ts       # API inspector
    ├── event-inspector.ts     # Event inspector
    ├── state-viewer.ts        # State viewer
    ├── logs.ts                # Development logs
    ├── testing.ts             # Testing utilities
    └── feature-flags.ts       # Feature flag dashboard
```

## File Count Summary

- **Total Files**: ~50 files
- **Layer 1 (Auth)**: 6 files
- **Layer 2 (User)**: 6 files
- **Layer 3 (DB)**: 8 files
- **Layer 4 (Actions)**: 6 files
- **Layer 5 (Realtime)**: 6 files
- **Layer 6 (Permissions)**: 6 files
- **Layer 7 (DevTools)**: 7 files
- **Root**: 2 files (index.ts, README.md)

## Key Design Principles

1. **Zero Dependencies on Existing Code**: All imports must be from within `/platform` or external libraries
2. **Modular Architecture**: Each layer is independent and can be used separately
3. **Type Safety**: Full TypeScript with Zod validation
4. **Future-Proof**: Designed for multi-tenancy, analytics, SIEM integration
5. **Optional Integration**: Tools can optionally use platform features, but not required

## Integration Points (Optional)

- Tools can emit events via `platform.actions.emit()`
- Components can use `platform.permissions.canAccess()`
- Realtime features can use `platform.realtime.subscribe()`
- But existing code continues to work without these

## Safety Guarantees

✅ No modifications to existing files
✅ No breaking changes
✅ Completely isolated namespace
✅ Optional adoption - existing code unaffected
✅ Production-safe (devtools only in dev mode)

