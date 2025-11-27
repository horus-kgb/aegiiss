/**
 * Notification Settings Management
 * 
 * Platform-level notification preferences.
 */

import {
  NotificationSettingsSchema,
  type NotificationSettings,
} from './schemas';

// In-memory store (in production, use platform.db layer)
const notificationStore = new Map<string, NotificationSettings>();

/**
 * Get notification settings
 */
export async function getNotificationSettings(
  userId: string
): Promise<NotificationSettings | null> {
  return notificationStore.get(userId) || null;
}

/**
 * Create or update notification settings
 */
export async function upsertNotificationSettings(
  userId: string,
  data: Partial<Omit<NotificationSettings, 'userId' | 'updatedAt'>>
): Promise<NotificationSettings> {
  const existing = await getNotificationSettings(userId);
  const now = Date.now();

  const settings: NotificationSettings = {
    userId,
    email: {
      enabled: true,
      jobCompleted: true,
      jobFailed: true,
      findingDetected: true,
      weeklyDigest: false,
      ...existing?.email,
      ...data.email,
    },
    browser: {
      enabled: true,
      jobCompleted: true,
      jobFailed: true,
      findingDetected: true,
      ...existing?.browser,
      ...data.browser,
    },
    webhook: {
      enabled: false,
      url: undefined,
      events: [],
      ...existing?.webhook,
      ...data.webhook,
    },
    updatedAt: now,
  };

  // Validate
  const validated = NotificationSettingsSchema.parse(settings);
  notificationStore.set(userId, validated);

  return validated;
}

/**
 * Update notification settings
 */
export async function updateNotificationSettings(
  userId: string,
  data: Partial<Omit<NotificationSettings, 'userId' | 'updatedAt'>>
): Promise<NotificationSettings> {
  return upsertNotificationSettings(userId, data);
}

/**
 * Check if notification type is enabled
 */
export async function isNotificationEnabled(
  userId: string,
  type: 'email' | 'browser' | 'webhook',
  event?: string
): Promise<boolean> {
  const settings = await getNotificationSettings(userId);
  if (!settings) {
    return false;
  }

  const channel = settings[type];
  if (!channel.enabled) {
    return false;
  }

  if (type === 'webhook' && event) {
    return channel.events.includes(event);
  }

  if (type === 'email' && event) {
    return (channel as NotificationSettings['email'])[event as keyof NotificationSettings['email']] === true;
  }

  if (type === 'browser' && event) {
    return (channel as NotificationSettings['browser'])[event as keyof NotificationSettings['browser']] === true;
  }

  return true;
}

/**
 * Validate notification settings
 */
export function validateNotificationSettings(
  data: unknown
): NotificationSettings {
  return NotificationSettingsSchema.parse(data);
}

