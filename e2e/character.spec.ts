import { test, expect } from './fixtures';

test.describe('characters page', () => {
  test('redirects / to the first page of characters', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/characters\?page=1$/u);
    await expect(page.getByRole('link', { name: /Rick Sanchez/u })).toBeVisible();
  });

  test('shows the layout, the search form, characters and pagination', async ({ page }) => {
    await page.goto('/characters?page=1');

    await expect(page.getByRole('heading', { name: 'Character Catalog' })).toBeVisible();
    await expect(page.getByRole('searchbox', { name: 'Search characters' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Rick Sanchez/u })).toBeVisible();
    await expect(page.getByText(/^1 \/ \d+$/u)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Prev' })).toBeHidden();
    await expect(page.getByText('Nothing found')).toBeHidden();
  });

  test('moves between pages with Next and Prev', async ({ page }) => {
    await page.goto('/characters?page=1');

    await page.getByRole('link', { name: 'Next' }).click();
    await expect(page).toHaveURL(/page=2/u);
    await expect(page.getByText(/^2 \/ \d+$/u)).toBeVisible();

    await page.getByRole('link', { name: 'Prev' }).click();
    await expect(page).toHaveURL(/page=1/u);
    await expect(page.getByText(/^1 \/ \d+$/u)).toBeVisible();
  });

  test('keeps the page after a reload', async ({ page }) => {
    await page.goto('/characters?page=2');
    await expect(page.getByText(/^2 \/ \d+$/u)).toBeVisible();

    await page.reload();

    await expect(page).toHaveURL(/page=2/u);
    await expect(page.getByText(/^2 \/ \d+$/u)).toBeVisible();
  });
});

test.describe('characters search', () => {
  test('searches from page 1 and clears the search', async ({ page }) => {
    await page.goto('/characters?page=2');

    await page.getByRole('searchbox', { name: 'Search characters' }).fill('morty');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page).toHaveURL(/page=1/u);
    await expect(page).toHaveURL(/search=morty/u);
    await expect(page.getByRole('link', { name: /Morty Smith/u })).toBeVisible();

    await page.getByRole('button', { name: 'Clear' }).click();

    await expect(page).not.toHaveURL(/search=/u);
    await expect(page.getByRole('searchbox', { name: 'Search characters' })).toHaveValue('');
  });

  test('shows "Nothing found" when the search has no results', async ({ page }) => {
    await page.goto('/characters?page=1');

    await page.getByRole('searchbox', { name: 'Search characters' }).fill('zzzzzzzz');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page.getByText('Nothing found')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Next' })).toBeHidden();
  });
});
