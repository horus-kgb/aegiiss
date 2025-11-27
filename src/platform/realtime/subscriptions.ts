/**
 * Realtime Subscription Helpers
 * 
 * Helpers for managing realtime subscriptions.
 */

import { sse } from './sse';
import { websocket } from './websocket';

export type SubscriptionType = 'sse' | 'websocket';

export interface Subscription {
  id: string;
  type: SubscriptionType;
  channel: string;
  url: string;
  active: boolean;
  unsubscribe: () => void;
}

const subscriptions = new Map<string, Subscription>();

/**
 * Create a subscription
 */
export function createSubscription(
  type: SubscriptionType,
  channel: string,
  url: string,
  handler: (data: unknown) => void
): Subscription {
  const id = `${type}:${channel}:${Date.now()}`;
  let unsubscribe: () => void;

  if (type === 'sse') {
    unsubscribe = sse.subscribe(channel, url, handler);
  } else {
    const ws = websocket.connect(channel, url);
    if (ws) {
      unsubscribe = websocket.on(channel, handler);
    } else {
      unsubscribe = () => {};
    }
  }

  const subscription: Subscription = {
    id,
    type,
    channel,
    url,
    active: true,
    unsubscribe: () => {
      unsubscribe();
      subscription.active = false;
      subscriptions.delete(id);
    },
  };

  subscriptions.set(id, subscription);
  return subscription;
}

/**
 * Get subscription
 */
export function getSubscription(id: string): Subscription | null {
  return subscriptions.get(id) || null;
}

/**
 * Get all subscriptions
 */
export function getAllSubscriptions(): Subscription[] {
  return Array.from(subscriptions.values());
}

/**
 * Get subscriptions for a channel
 */
export function getSubscriptionsForChannel(channel: string): Subscription[] {
  return Array.from(subscriptions.values()).filter(
    (sub) => sub.channel === channel
  );
}

/**
 * Unsubscribe from subscription
 */
export function unsubscribe(id: string): boolean {
  const subscription = subscriptions.get(id);
  if (!subscription) {
    return false;
  }

  subscription.unsubscribe();
  return true;
}

/**
 * Unsubscribe from all subscriptions
 */
export function unsubscribeAll(): void {
  for (const subscription of subscriptions.values()) {
    subscription.unsubscribe();
  }
}

/**
 * Export subscription helpers
 */
export const subscriptionsHelper = {
  create: createSubscription,
  get: getSubscription,
  getAll: getAllSubscriptions,
  getForChannel: getSubscriptionsForChannel,
  unsubscribe,
  unsubscribeAll,
};

