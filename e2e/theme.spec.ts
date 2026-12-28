import { expect, test } from '@playwright/test';

test.use({ colorScheme: 'light' });

test('switches theme and remembers it after reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('switch', { name: 'Dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('switch', { name: 'Dark theme' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
});
