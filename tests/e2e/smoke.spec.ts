import { expect, test } from '@playwright/test';

test('production folio loads under Pages base path and remains interactive', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  const failed: string[] = [];
  page.on('response', (response) => {
    if (response.status() === 404) failed.push(response.url());
  });
  await page.goto('/a-fantasian-chronicle/');
  await expect(page.locator('.folio')).toBeVisible();
  const initial = await page.locator('.folio-body').innerText();
  expect(initial.trim().length).toBeGreaterThan(100);
  await page.getByRole('button', { name: 'Open the book to a random page' }).click();
  const second = await page.locator('.folio-body').innerText();
  expect(second.trim().length).toBeGreaterThan(100);
  expect(second).not.toEqual(initial);
  await page.getByRole('button', { name: 'Next random page' }).click();
  expect((await page.locator('.folio-body').innerText()).trim().length).toBeGreaterThan(100);
  await page.reload();
  await expect(page.locator('.folio')).toBeVisible();
  expect(failed).toEqual([]);
  expect(errors).toEqual([]);
});

test('seed permalink recreates the same folio', async ({ page }) => {
  await page.goto('/a-fantasian-chronicle/?seed=permalink-42');
  const first = await page.locator('.folio').innerText();
  await page.goto('/a-fantasian-chronicle/?seed=permalink-42');
  await expect(page.locator('.folio')).toContainText('A Fantasian Chronicle');
  expect(await page.locator('.folio').innerText()).toEqual(first);
});
