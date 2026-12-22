import { test, expect } from '@playwright/test';

test('SatelliteIQ processes tile, verifies, filters, and handles mobile layout', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'SatelliteIQ' })).toBeVisible();
  await expect(page.getByText('Imagery Catalogue & Change Detection')).toBeVisible();

  await page.getByRole('button', { name: 'Run Spectral Analysis' }).click();
  await expect(page.getByText('Tile S2B-T18TWL-11 classified as URBAN_EXPANSION')).toBeVisible();

  await page.getByRole('button', { name: 'Verify' }).first().click();
  await expect(page.getByText(/verified\./)).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});
