/**
 * Input Validation Utilities
 * Non-breaking security enhancements
 */

import { z } from "zod";

// Common validation schemas
export const ipSchema = z.string().regex(/^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/);
export const urlSchema = z.string().url();
export const domainSchema = z.string().regex(/^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/);
export const hashSchema = z.string().regex(/^[a-fA-F0-9]{32,64}$/); // MD5, SHA256, SHA512

export function validateIP(ip: string): boolean {
  return ipSchema.safeParse(ip).success;
}

export function validateURL(url: string): boolean {
  return urlSchema.safeParse(url).success;
}

export function validateDomain(domain: string): boolean {
  return domainSchema.safeParse(domain).success;
}

export function validateHash(hash: string): boolean {
  return hashSchema.safeParse(hash).success;
}

export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .trim()
    .slice(0, 10000); // Limit length
}

export function validateSQLInjection(input: string): boolean {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/i,
    /('|(\\')|(;)|(\\)|(\/\*)|(\*\/)|(\-\-)|(\#))/i,
    /(\bOR\b.*=.*)|(\bAND\b.*=.*)/i,
  ];
  return !sqlPatterns.some(pattern => pattern.test(input));
}

export function validateXSS(input: string): boolean {
  const xssPatterns = [
    /<script[^>]*>.*?<\/script>/gi,
    /<iframe[^>]*>.*?<\/iframe>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
  ];
  return !xssPatterns.some(pattern => pattern.test(input));
}

