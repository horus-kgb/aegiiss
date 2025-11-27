# User Profile & Preferences Layer

## Overview

The User Profile & Preferences Layer provides comprehensive user profile management, preferences storage, notification settings, and tool-specific preferences. This layer is completely independent from existing user tables.

## Features

- **Profile Schema**: Zod schemas for user profile data
- **Preferences**: User preferences management
- **Notifications**: Notification settings and preferences
- **Tool Preferences**: Tool-specific user preferences

## Usage

```typescript
import { user } from '@/platform';

// Get user profile
const profile = await user.profile.get(userId);

// Update preferences
await user.preferences.update(userId, {
  theme: 'dark',
  notifications: { email: true }
});

// Get notification settings
const settings = await user.notifications.get(userId);
```

## Safety

- Completely independent from existing `profiles` table
- Uses platform's own data layer
- Optional enhancement
- No breaking changes

