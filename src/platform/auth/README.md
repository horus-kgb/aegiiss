# Authentication Layer

## Overview

The Authentication Layer provides advanced token management, session handling, signed action utilities, and authorization helpers. This layer enhances but does not replace existing authentication logic.

## Features

- **Token Helpers**: JWT creation, validation, refresh token management
- **Session Helpers**: Session creation, validation, timeout handling
- **Signed Actions**: HMAC-signed action utilities for audit compliance
- **Middleware**: Server-side middleware for request authentication
- **Authorization**: Fine-grained authorization helpers

## Usage

```typescript
import { auth } from '@/platform';

// Create a token
const token = await auth.tokens.create({ userId: '123', role: 'admin' });

// Validate a token
const payload = await auth.tokens.validate(token);

// Create a signed action
const signedAction = await auth.signedActions.create({
  action: 'job.execute',
  userId: '123',
  metadata: { jobId: '456' }
});

// Verify signed action
const isValid = await auth.signedActions.verify(signedAction);
```

## Safety

- Does not modify existing auth logic
- Completely independent from `useAuth` hook
- Optional enhancement layer
- Production-ready and secure

