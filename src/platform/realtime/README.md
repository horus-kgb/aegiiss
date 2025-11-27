# Realtime Layer

## Overview

The Realtime Layer provides SSE wrapper, WebSocket broadcaster, presence system, realtime subscription helpers, and connection state managers. This layer does not modify existing SSE streams for jobs.

## Features

- **SSE Wrapper**: Server-Sent Events wrapper for real-time updates
- **WebSocket Broadcaster**: WebSocket connection management
- **Presence System**: User presence tracking
- **Subscription Helpers**: Realtime subscription management
- **Connection State**: Connection state managers

## Usage

```typescript
import { realtime } from '@/platform';

// Subscribe to SSE stream
const unsubscribe = realtime.sse.subscribe('jobs', (data) => {
  console.log('Job update:', data);
});

// Track presence
realtime.presence.setPresence(userId, 'online');

// Use WebSocket
realtime.websocket.connect('wss://example.com');
```

## Safety

- Does not modify existing SSE streams for jobs
- Completely independent
- Optional enhancement
- No breaking changes

