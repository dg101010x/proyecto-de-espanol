import { test, expect } from '@playwright/test';

// The solo-only site (built with VITE_APP_MODE=solo): the original game, no live mode.

test('solo site: no live mode anywhere', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    const host = new URL(r.url()).hostname;
    if (!['localhost', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(host)) outside.push(r.url());
  });

  await page.goto('/');
  await expect(page.getByTestId('start')).toBeVisible();
  await expect(page.getByTestId('join')).toHaveCount(0);
  await expect(page.getByText('Modo en vivo')).toHaveCount(0);
  await expect(page.locator('.privacy')).toHaveText('Tu foto se queda en tu Chromebook. No se envía a ningún lado.');

  // Live-mode links just open the solo game.
  for (const path of ['/profesor', '/?codigo=123456']) {
    await page.goto(path);
    await expect(page.getByTestId('start')).toBeVisible();
    await expect(page.getByTestId('teacher-pw')).toHaveCount(0);
    await expect(page.getByTestId('join-code')).toHaveCount(0);
  }

  // The solo game starts as before.
  await page.getByTestId('start').click();
  await expect(page.getByTestId('no-photo')).toBeVisible();
  expect(outside).toEqual([]);
});
