import { test, expect } from './fixtures';

test.describe('not found page', () => {
  test('shows 404 for an unknown route', async ({ page }) => {
    await page.goto('/some-unknown-page');

    await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
    await expect(page.getByText('Page not found')).toBeVisible();
  });

  test('"Back to home" leads to the characters list', async ({ page }) => {
    await page.goto('/some-unknown-page');

    await page.getByRole('link', { name: 'Back to home' }).click();

    await expect(page).toHaveURL(/\/characters\?page=1$/u);
    await expect(page.getByRole('link', { name: /Rick Sanchez/u })).toBeVisible();
  });

  test('shows 404 for an invalid character id', async ({ page }) => {
    await page.goto('/characters/abc');

    await expect(page.getByText('Page not found')).toBeVisible();
  });
});
