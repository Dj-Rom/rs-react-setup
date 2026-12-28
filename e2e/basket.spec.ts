import { expect, test } from '@playwright/test';

test('adds a product and shows it in the basket', async ({ page }) => {
  await page.goto('/');
  const title = (await page.getByRole('heading', { level: 3 }).first().textContent()) ?? '';
  await page.getByRole('button', { name: 'Buy now' }).first().click();
  await page.getByRole('link', { name: 'Basket, 1 items' }).click();
  await expect(page).toHaveURL('/basket');
  await expect(page.getByRole('listitem').filter({ hasText: title })).toBeVisible();
  await page.getByRole('link', { name: 'Back to store' }).click();
  await expect(page).toHaveURL('/');
});

test('changes quantity and removes the item in the basket', async ({ page }) => {
  await page.goto('/');
  const title = (await page.getByRole('heading', { level: 3 }).first().textContent()) ?? '';
  await page.getByRole('button', { name: 'Buy now' }).first().click();
  await page.getByRole('link', { name: 'Basket, 1 items' }).click();
  await page.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(page.getByRole('link', { name: 'Basket, 2 items' })).toBeVisible();
  await page.getByRole('button', { name: `Remove ${title}` }).click();
  await expect(page.getByText('Your basket is empty.')).toBeVisible();
});

test('keeps the basket after reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Buy now' }).first().click();
  await page.reload();
  await expect(page.getByRole('link', { name: 'Basket, 1 items' })).toBeVisible();
});
