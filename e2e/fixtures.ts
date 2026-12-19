import { test as base, expect, type Page } from '@playwright/test';
import { respond } from './mock-data';

export const CORS = { 'access-control-allow-origin': '*' };
const AVATAR = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>';

async function mockApi(page: Page) {
  await page.route('**/rickandmortyapi.com/api/character/avatar/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/svg+xml', headers: CORS, body: AVATAR }),
  );
  await page.route(/rickandmortyapi\.com\/api\/character(\/\d+)?(\?.*)?$/u, (route) => {
    const { status, body } = respond(new URL(route.request().url()));

    return route.fulfill({ status, headers: CORS, json: body });
  });
}

export const test = base.extend({
  page: async ({ page }, provide) => {
    await mockApi(page);
    await provide(page);
  },
});

export { expect };
