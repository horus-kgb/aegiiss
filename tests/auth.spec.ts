import { test, expect } from '@playwright/test';

test('redirects unauthenticated user to /auth', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/auth/);
  await expect(page.getByRole('heading', { name: /Aegis/i })).toBeVisible();
});

test('auth page has sign in and sign up tabs', async ({ page }) => {
  await page.goto('/auth');
  await expect(page.getByText(/Sign In/i)).toBeVisible();
  await expect(page.getByText(/Sign Up/i)).toBeVisible();
});


