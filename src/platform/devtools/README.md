# Developer Tools / Internal Tools Layer

## Overview

The Developer Tools Layer provides API inspector, event inspector, state viewer, development logs, testing utilities, and feature flag dashboard. This layer must not expose sensitive data in production mode.

## Features

- **API Inspector**: Inspect API calls and responses
- **Event Inspector**: Inspect platform events
- **State Viewer**: View platform state
- **Development Logs**: Development logging utilities
- **Testing Utilities**: Testing helpers
- **Feature Flags**: Feature flag dashboard

## Usage

```typescript
import { devtools } from '@/platform';

// Only available in development
if (import.meta.env.DEV) {
  devtools.api.inspect(request);
  devtools.events.inspect('job.completed');
  devtools.state.view();
}
```

## Safety

- Only active in development mode
- Does not expose sensitive data in production
- Completely optional
- No impact on production code

