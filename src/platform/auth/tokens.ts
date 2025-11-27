/**
 * Token Helpers
 * 
 * JWT creation, validation, and refresh token management.
 * Does not modify existing Supabase auth tokens.
 */

import type { TokenPayload, TokenOptions } from './types';

const DEFAULT_EXPIRES_IN = 3600; // 1 hour
const DEFAULT_ISSUER = 'aegis-platform';
const DEFAULT_AUDIENCE = 'aegis-client';

/**
 * Create a JWT-like token (for platform internal use)
 * Note: This is separate from Supabase auth tokens
 */
export async function createToken(
  payload: TokenPayload,
  options: TokenOptions = {}
): Promise<string> {
  const {
    expiresIn = DEFAULT_EXPIRES_IN,
    issuer = DEFAULT_ISSUER,
    audience = DEFAULT_AUDIENCE,
    secret = getDefaultSecret(),
  } = options;

  const now = Math.floor(Date.now() / 1000);
  const tokenPayload: TokenPayload = {
    ...payload,
    iat: now,
    exp: now + expiresIn,
    iss: issuer,
    aud: audience,
  };

  // In production, use a proper JWT library
  // This is a simplified version for platform internal tokens
  const header = {
    alg: 'HS256',
    typ: 'JWT',
  };

  const encodedHeader = btoa(JSON.stringify(header));
  const encodedPayload = btoa(JSON.stringify(tokenPayload));
  
  // Simple HMAC-like signature (in production, use crypto.subtle)
  const signature = await createSignature(
    `${encodedHeader}.${encodedPayload}`,
    secret
  );

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

/**
 * Validate a token
 */
export async function validateToken(
  token: string,
  options: TokenOptions = {}
): Promise<TokenPayload | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const [encodedHeader, encodedPayload, signature] = parts;
    
    // Verify signature
    const secret = options.secret || getDefaultSecret();
    const expectedSignature = await createSignature(
      `${encodedHeader}.${encodedPayload}`,
      secret
    );

    if (signature !== expectedSignature) {
      return null;
    }

    // Decode payload
    const payload = JSON.parse(atob(encodedPayload)) as TokenPayload;

    // Check expiration
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

/**
 * Refresh a token
 */
export async function refreshToken(
  token: string,
  options: TokenOptions = {}
): Promise<string | null> {
  const payload = await validateToken(token, options);
  if (!payload) {
    return null;
  }

  // Create new token with same payload but new expiration
  const { iat, exp, ...rest } = payload;
  return createToken(rest, options);
}

/**
 * Extract token payload without validation (for debugging)
 */
export function extractTokenPayload(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }
    return JSON.parse(atob(parts[1])) as TokenPayload;
  } catch {
    return null;
  }
}

// Internal helpers

async function createSignature(data: string, secret: string): Promise<string> {
  // In production, use crypto.subtle for proper HMAC
  // This is a simplified version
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
      encoder.encode(data)
    );
    return btoa(String.fromCharCode(...new Uint8Array(signature)));
  }
  
  // Fallback for environments without crypto.subtle
  // In production, this should never be used
  return btoa(data + secret);
}

function getDefaultSecret(): string {
  // In production, this should come from environment variables
  // For platform internal tokens, use a separate secret from Supabase
  return process.env.PLATFORM_TOKEN_SECRET || 'aegis-platform-secret-change-in-production';
}

