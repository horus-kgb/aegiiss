import { test, expect } from '@playwright/test';

test('jobs route redirects to /auth when unauthenticated', async ({ page }) => {
  await page.goto('/jobs');
  await expect(page).toHaveURL(/\/auth/);
});


