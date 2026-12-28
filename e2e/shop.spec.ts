import { expect, test } from '@playwright/test';

test('filters products by category', async ({ page }) => {
  await page.goto('/');
  const cards = page.getByRole('heading', { level: 3 });
  await expect(cards.first()).toBeVisible();
  const total = await cards.count();
  await page.getByRole('combobox', { name: 'Category' }).selectOption({ index: 1 });
  await expect(cards).not.toHaveCount(total);
  expect(await cards.count()).toBeGreaterThan(0);
});

test('shows only favorites when the filter is on', async ({ page }) => {
  await page.goto('/');
  const cards = page.getByRole('heading', { level: 3 });
  await expect(cards.first()).toBeVisible();
  const total = await cards.count();
  await page.getByRole('button', { name: 'Add to favorites' }).first().click();
  await page.getByRole('button', { name: 'Show favorites' }).click();
  await expect(cards).toHaveCount(1);
  await page.getByRole('button', { name: 'Show all' }).click();
  await expect(cards).toHaveCount(total);
});
