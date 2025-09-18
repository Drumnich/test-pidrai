import { test as setup, expect } from '@playwright/test';

const authFile = 'tests/.auth/user.json';

setup('authenticate', async ({ page }) => {
  // Go to login page
  await page.goto('/auth');
  
  // Fill in test credentials (you may need to create a test user)
  await page.fill('[data-testid="email-input"]', 'test@example.com');
  await page.fill('[data-testid="password-input"]', 'testpassword');
  
  // Click login button
  await page.click('[data-testid="login-button"]');
  
  // Wait for navigation to home page
  await page.waitForURL('/');
  
  // Verify user is logged in
  await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
  
  // Save authentication state
  await page.context().storageState({ path: authFile });
});