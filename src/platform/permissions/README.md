# Permissions Layer

## Overview

The Permissions Layer provides role definitions, capability maps, access guards, component-level access helpers, and server-side authorization helpers. This layer is optional and does not interfere with existing RBAC.

## Features

- **Role Definitions**: Platform role definitions
- **Capability Maps**: Permission capability mappings
- **Access Guards**: Access control guards
- **Component Helpers**: React component-level access helpers
- **Server Helpers**: Server-side authorization helpers

## Usage

```typescript
import { permissions } from '@/platform';

// Check permission
const canAccess = permissions.guards.canAccess(user, 'tool:execute');

// Use in component
<permissions.components.Protected>
  <ToolButton />
</permissions.components.Protected>
```

## Safety

- Optional and does not interfere with existing RBAC
- Completely independent
- No breaking changes
- Can be used alongside existing permission system

