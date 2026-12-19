import { test, expect } from './fixtures';

test.describe('character details', () => {
  test('is hidden until a character is selected', async ({ page }) => {
    await page.goto('/characters?page=1');

    await expect(page.getByRole('link', { name: /Rick Sanchez/u })).toBeVisible();
    await expect(page.locator('aside')).toBeHidden();
  });

  test('opens next to the list and closes with Close', async ({ page }) => {
    await page.goto('/characters?page=1');

    await page.getByRole('link', { name: /Rick Sanchez/u }).click();

    await expect(page).toHaveURL(/\/characters\/1\?page=1/u);
    await expect(
      page.locator('aside').getByRole('heading', { name: 'Rick Sanchez' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: /Morty Smith/u })).toBeVisible();

    await page.getByRole('link', { name: 'Close' }).click();

    await expect(page).toHaveURL(/\/characters\?page=1$/u);
    await expect(page.locator('aside')).toBeHidden();
  });
});
