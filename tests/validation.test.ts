import { describe, test, expect } from '@playwright/test';
import { validatePasswordStrength } from '../src/lib/validation';

describe('Password Validation', () => {
  test('rejects passwords shorter than 8 characters', () => {
    const result = validatePasswordStrength('Short1!');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Password must be at least 8 characters long');
  });

  test('requires uppercase letter', () => {
    const result = validatePasswordStrength('password123!');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Password must contain at least one uppercase letter');
  });

  test('requires lowercase letter', () => {
    const result = validatePasswordStrength('PASSWORD123!');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Password must contain at least one lowercase letter');
  });

  test('requires number', () => {
    const result = validatePasswordStrength('Password!');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Password must contain at least one number');
  });

  test('requires special character', () => {
    const result = validatePasswordStrength('Password123');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Password must contain at least one special character');
  });

  test('accepts valid password', () => {
    const result = validatePasswordStrength('Password123!');
    expect(result.valid).toBe(true);
    expect(result.errors.length).toBe(0);
  });

  test('identifies strong password', () => {
    const result = validatePasswordStrength('VeryStrongPassword123!@#');
    expect(result.valid).toBe(true);
    expect(result.strength).toBe('strong');
  });

  test('identifies medium password', () => {
    const result = validatePasswordStrength('MediumPass123!');
    expect(result.valid).toBe(true);
    expect(result.strength).toBe('medium');
  });

  test('identifies weak password', () => {
    const result = validatePasswordStrength('Weak123!');
    expect(result.valid).toBe(true);
    expect(result.strength).toBe('weak');
  });
});

