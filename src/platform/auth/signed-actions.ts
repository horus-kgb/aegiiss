/**
 * Signed Action Utilities
 * 
 * HMAC-signed action utilities for audit compliance and authorization artifacts.
 * Complements existing authorization_artifacts table.
 */

import type { SignedAction, SignedActionPayload } from './types';

/**
 * Create a signed action
 */
export async function createSignedAction(
  payload: SignedActionPayload,
  secret?: string
): Promise<SignedAction> {
  const timestamp = Date.now();
  const actionPayload = {
    ...payload,
    timestamp,
  };

  const signature = await createActionSignature(actionPayload, secret);

  return {
    ...actionPayload,
    signature,
  };
}

/**
 * Verify a signed action
 */
export async function verifySignedAction(
  signedAction: SignedAction,
  secret?: string
): Promise<boolean> {
  try {
    // Check timestamp (prevent replay attacks)
    const maxAge = 5 * 60 * 1000; // 5 minutes
    const age = Date.now() - signedAction.timestamp;
    if (age > maxAge || age < 0) {
      return false;
    }

    // Verify signature
    const { signature, ...payload } = signedAction;
    const expectedSignature = await createActionSignature(payload, secret);

    return signature === expectedSignature;
  } catch {
    return false;
  }
}

/**
 * Extract action payload (without signature)
 */
export function extractActionPayload(
  signedAction: SignedAction
): SignedActionPayload {
  const { signature, ...payload } = signedAction;
  return payload;
}

/**
 * Create action signature
 */
async function createActionSignature(
  payload: SignedActionPayload,
  secret?: string
): Promise<string> {
  const key = secret || getDefaultSecret();
  const data = JSON.stringify(payload);

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      encoder.encode(key),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const signature = await crypto.subtle.sign(
      'HMAC',
      cryptoKey,
      encoder.encode(data)
    );
    return btoa(String.fromCharCode(...new Uint8Array(signature)));
  }

  // Fallback (should not be used in production)
  return btoa(data + key);
}

function getDefaultSecret(): string {
  return (
    process.env.PLATFORM_ACTION_SECRET ||
    'aegis-action-secret-change-in-production'
  );
}

