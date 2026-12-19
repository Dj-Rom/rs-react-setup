import { test, expect } from './fixtures';

const LINKS = [
  { name: 'GitHub', href: 'https://github.com/Dj-Rom' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/aleh-kapusta/' },
  { name: 'RS School React course', href: 'https://rs.school/courses/reactjs' },
];

test.describe('about page', () => {
  test('opens from the navigation link', async ({ page }) => {
    await page.goto('/characters?page=1');

    await page.getByRole('link', { name: 'About', exact: true }).click();

    await expect(page).toHaveURL(/\/about$/u);
    await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeVisible();
  });

  test('shows the author info and the course section', async ({ page }) => {
    await page.goto('/about');

    await expect(page.getByRole('heading', { name: 'Author' })).toBeVisible();
    await expect(page.getByText('Aleh Kapusta')).toBeVisible();
    await expect(page.getByText(/Poznań, Poland/u)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Course' })).toBeVisible();
  });

  for (const { name, href } of LINKS) {
    test(`has the "${name}" link opening in a new tab`, async ({ page }) => {
      await page.goto('/about');

      const link = page.getByRole('link', { name });

      await expect(link).toHaveAttribute('href', href);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noreferrer/u);
    });
  }
});
