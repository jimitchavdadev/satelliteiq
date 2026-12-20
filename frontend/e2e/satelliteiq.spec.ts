import { test, expect } from '@playwright/test';

test('SatelliteIQ processes tile and classifies land-use change', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'SatelliteIQ' })).toBeVisible();
  await expect(page.getByText('Imagery Catalogue & Change Detection')).toBeVisible();

  await page.getByRole('button', { name: 'Run Spectral Analysis' }).click();
  await expect(page.getByText('Tile S2B-T18TWL-11 classified as URBAN_EXPANSION')).toBeVisible();
});
