import { test, expect, CORS } from './fixtures';
import { respond } from './mock-data';

const DELAY_MS = 2500;

test.describe('loading state', () => {
  test('shows the loader while the list is loading', async ({ page }) => {
    await page.route(/rickandmortyapi\.com\/api\/character(\?.*)?$/u, async (route) => {
      await new Promise((resolve) => {
        setTimeout(resolve, DELAY_MS);
      });

      const { status, body } = respond(new URL(route.request().url()));

      await route.fulfill({ status, headers: CORS, json: body });
    });

    await page.goto('/characters?page=1');

    await expect(page.getByRole('status')).toHaveText('Loading...');
    await expect(page.getByRole('link', { name: /Rick Sanchez/u })).toBeVisible();
    await expect(page.getByRole('status')).toBeHidden();
  });
});
