/**
 * Webhook Dispatcher
 * 
 * Dispatch events to webhook endpoints.
 */

import { emit } from './emitter';

export interface WebhookConfig {
  url: string;
  secret?: string;
  events: string[];
  enabled: boolean;
}

const webhookConfigs: WebhookConfig[] = [];

/**
 * Register a webhook
 */
export function registerWebhook(config: WebhookConfig): void {
  webhookConfigs.push(config);
}

/**
 * Unregister a webhook
 */
export function unregisterWebhook(url: string): boolean {
  const index = webhookConfigs.findIndex((config) => config.url === url);
  if (index === -1) {
    return false;
  }
  webhookConfigs.splice(index, 1);
  return true;
}

/**
 * Dispatch event to webhooks
 */
export async function dispatch(
  event: string,
  data: unknown
): Promise<void> {
  const relevantWebhooks = webhookConfigs.filter(
    (config) => config.enabled && config.events.includes(event)
  );

  for (const webhook of relevantWebhooks) {
    try {
      await sendWebhook(webhook, event, data);
    } catch (error) {
      console.error(`Failed to send webhook to ${webhook.url}:`, error);
      emit('webhook.failed', { webhook: webhook.url, event, error });
    }
  }
}

/**
 * Send webhook request
 */
async function sendWebhook(
  config: WebhookConfig,
  event: string,
  data: unknown
): Promise<void> {
  const payload = {
    event,
    data,
    timestamp: Date.now(),
  };

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (config.secret) {
    // In production, add HMAC signature
    headers['X-Webhook-Signature'] = await createWebhookSignature(
      JSON.stringify(payload),
      config.secret
    );
  }

  const response = await fetch(config.url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Webhook failed: ${response.status} ${response.statusText}`);
  }

  emit('webhook.sent', { webhook: config.url, event });
}

/**
 * Create webhook signature
 */
async function createWebhookSignature(
  payload: string,
  secret: string
): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const signature = await crypto.subtle.sign(
      'HMAC',
      key,
      encoder.encode(payload)
    );
    return btoa(String.fromCharCode(...new Uint8Array(signature)));
  }
  return btoa(payload + secret);
}

/**
 * Get all webhook configs
 */
export function getWebhooks(): WebhookConfig[] {
  return [...webhookConfigs];
}

/**
 * Export webhook dispatcher
 */
export const webhooks = {
  register: registerWebhook,
  unregister: unregisterWebhook,
  dispatch,
  getWebhooks,
};

