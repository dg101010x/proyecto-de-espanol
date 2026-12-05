import { test, expect, chromium, type Page, type Browser } from '@playwright/test';
import { readFileSync } from 'node:fs';

/** The production CSP from vercel.json, applied here so tests catch anything it would block. */
const CSP = (JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as {
  headers: { source: string; headers: { key: string; value: string }[] }[];
}).headers[0].headers.find((h) => h.key === 'Content-Security-Policy')!.value;

const BASE = 'http://localhost:4173';
const STOPS = 15;
const FAKE_CAMERA = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'];

/** Answers the current stop. healthy=true picks the healthy option (original index 0). */
async function answer(page: Page, healthy: boolean) {
  const choices = page.locator('.choice');
  await expect(choices).toHaveCount(3);
  const originals = await choices.evaluateAll((els) => els.map((e) => e.getAttribute('data-original')));
  const pos = originals.findIndex((o) => (healthy ? o === '0' : o !== '0'));
  await choices.nth(pos).click();
}

async function playDay(page: Page, pattern: (i: number) => boolean) {
  for (let i = 0; i < STOPS; i++) {
    await expect(page.getByTestId('hud-count')).toHaveText(`Pregunta ${i + 1} de ${STOPS}`);
    await answer(page, pattern(i));
    await expect(page.getByTestId('feedback')).toBeVisible();
    // Answers can't be changed after submitting.
    await expect(page.locator('.choices.is-locked')).toHaveCount(1);
    await page.getByTestId('next').click();
  }
  await expect(page.getByTestId('results-title')).toBeVisible();
}

let browser: Browser;
test.afterEach(async () => {
  await browser?.close();
});

test('full playthrough with a fake camera', async () => {
  browser = await chromium.launch({ args: FAKE_CAMERA });
  const context = await browser.newContext({ baseURL: BASE, viewport: { width: 1366, height: 768 }, permissions: ['camera'] });
  const page = await context.newPage();

  // P0-4: no network requests after load except Google Fonts.
  const offenders: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    const allowed =
      u.origin === new URL(BASE).origin ||
      u.hostname === 'fonts.googleapis.com' ||
      u.hostname === 'fonts.gstatic.com' ||
      u.protocol === 'blob:' ||
      u.protocol === 'data:';
    if (!allowed) offenders.push(r.url());
  });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.route(`${BASE}/`, async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': CSP } });
  });

  await page.goto('/');
  const start = page.getByTestId('start');
  await expect(start).toHaveText(/Empezar el juego/);
  await expect(page.getByText('Tu foto se queda en tu Chromebook. No se envía a ningún lado.')).toBeVisible();
  expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(64);
  await start.click();

  await page.getByTestId('use-camera').click();
  await expect(page.getByTestId('shoot')).toBeEnabled({ timeout: 15_000 });
  await page.getByTestId('shoot').click();

  // Confirm shows the face on the body; the camera stream is stopped.
  await expect(page.getByTestId('confirm-avatar').locator('image')).toHaveAttribute('href', /^blob:/);
  const videoHasStream = await page.evaluate(() => !!document.querySelector('video')?.srcObject);
  expect(videoHasStream).toBe(false);

  // Retake goes back to the live camera without a reload.
  await page.getByTestId('retake').click();
  await expect(page.getByTestId('shoot')).toBeEnabled({ timeout: 15_000 });
  await page.getByTestId('shoot').click();
  await page.getByTestId('confirm-go').click();
  await page.getByTestId('open-eyes').click();

  // HUD starts at 50%, 7:00 a. m.
  await expect(page.getByTestId('meter-pct')).toHaveText('50%');
  await expect(page.getByTestId('hud-time')).toHaveText('7:00 a. m.');

  // Mirror moment: the face appears in the bathroom mirror at stop 2.
  await answer(page, true);
  await expect(page.getByTestId('meter-pct')).toHaveText('55%');
  await page.getByTestId('next').click();
  await expect(page.locator('svg.scene-svg[data-scene="bathroom"] svg.avatar image')).toHaveAttribute('href', /^blob:/);

  // Everything is in Spanish: no English help toggle, no English lines.
  await expect(page.locator('.help-toggle, .en, [lang="en"]')).toHaveCount(0);

  for (let i = 1; i < STOPS; i++) {
    const healthy = i % 2 === 0; // odd stops (2nd, 4th, …, 14th) unhealthy
    await expect(page.getByTestId('hud-count')).toHaveText(`Pregunta ${i + 1} de ${STOPS}`);
    await answer(page, healthy);
    const fb = page.getByTestId('feedback');
    await expect(fb).toBeVisible();
    if (!healthy) await expect(page.locator('.choice.is-best .choice-tag')).toHaveText('La mejor opción');
    await page.getByTestId('next').click();
  }

  // 50 + 5 (stop 1) + 7×(+5) + 7×(−5) = 55
  await expect(page.getByTestId('results-pct')).toHaveText('55%');
  await expect(page.getByTestId('results-count')).toHaveText(`Tomaste 8 de ${STOPS} decisiones saludables`);
  await expect(page.getByTestId('results-title')).toHaveText('Un día normal');
  await expect(page.locator('.remember-list li')).toHaveCount(7);
  await expect(page.locator('.recap-item')).toHaveCount(STOPS);
  await expect(page.locator('.recap-unit').first()).toHaveText(/^Unidad [123]$/);
  await expect(page.locator('.help-toggle, .en, [lang="en"]')).toHaveCount(0);

  // Play again: same photo, reshuffled day, back to 50%.
  await page.getByTestId('play-again').click();
  await page.getByTestId('open-eyes').click();
  await expect(page.getByTestId('meter-pct')).toHaveText('50%');
  await playDay(page, () => true);
  await expect(page.getByTestId('results-pct')).toHaveText('100%');
  await expect(page.getByTestId('results-title')).toHaveText('¡Un día súper feliz!');

  // Nothing persisted anywhere.
  const stored = await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length);
  expect(stored).toBe(0);

  expect(errors).toEqual([]); // includes CSP violations, which Chrome logs as console errors

  // New photo revokes the old blob URL (fetching it now fails, by design).
  const oldUrl = await page.locator('.selfie image').getAttribute('href');
  await page.getByTestId('new-photo').click();
  const stillLoads = await page.evaluate(async (u) => {
    try {
      await fetch(u!);
      return true;
    } catch {
      return false;
    }
  }, oldUrl);
  expect(stillLoads).toBe(false);

  expect(offenders).toEqual([]);
});

test('camera denied: finishes with "Jugar sin foto"', async () => {
  browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream'] });
  const context = await browser.newContext({ baseURL: BASE, viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();
  // Deny the permission prompt deterministically.
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('denied', 'NotAllowedError'));
  });
  await page.goto('/');
  await page.getByTestId('start').click();
  await page.getByTestId('use-camera').click();

  await expect(page.locator('.fail-title')).toHaveText('La cámara está bloqueada');
  const fail = page.locator('.capture-fail');
  await expect(fail.getByTestId('upload')).toBeVisible();
  await fail.getByTestId('no-photo').click();

  await expect(page.getByTestId('confirm-avatar').locator('image')).toHaveCount(0);
  await page.getByTestId('confirm-go').click();
  await page.getByTestId('open-eyes').click();
  await playDay(page, (i) => i < 4);
  // 50 + 4×5 − 11×5 = 15
  await expect(page.getByTestId('results-pct')).toHaveText('15%');
  await expect(page.getByTestId('results-title')).toHaveText('Un día difícil. ¡Mañana es otro día!');
});

test('no camera at all: upload a photo instead', async () => {
  browser = await chromium.launch();
  const context = await browser.newContext({ baseURL: BASE, viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('none', 'NotFoundError'));
  });
  await page.goto('/');
  await page.getByTestId('start').click();
  await page.getByTestId('use-camera').click();
  await expect(page.locator('.fail-title')).toHaveText('No encontramos una cámara');

  // A tiny generated PNG stands in for a student's photo.
  const png = await page.evaluate(async () => {
    const c = document.createElement('canvas');
    c.width = 300;
    c.height = 400;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#c98b62';
    ctx.fillRect(0, 0, 300, 400);
    const b: Blob = await new Promise((r) => c.toBlob((x) => r(x!), 'image/png'));
    return Array.from(new Uint8Array(await b.arrayBuffer()));
  });
  await page
    .locator('.capture-fail [data-testid=upload-input]')
    .setInputFiles({ name: 'yo.png', mimeType: 'image/png', buffer: Buffer.from(png) });
  await expect(page.getByTestId('confirm-avatar').locator('image')).toHaveAttribute('href', /^blob:/);
});

test('keyboard: Enter starts, 1/2/3 answers, Enter advances', async () => {
  browser = await chromium.launch();
  const page = await (await browser.newContext({ baseURL: BASE, viewport: { width: 1024, height: 600 } })).newPage();
  await page.goto('/');
  await page.keyboard.press('Enter'); // focus starts on Empezar el juego
  await page.getByTestId('no-photo').click();
  await page.keyboard.press('Enter'); // ¡Listo!
  await page.keyboard.press('Enter'); // Abrir los ojos
  await expect(page.getByTestId('hud-count')).toHaveText(`Pregunta 1 de ${STOPS}`);
  await page.keyboard.press('2');
  await expect(page.getByTestId('feedback')).toBeVisible();
  await page.keyboard.press('1'); // ignored: answer is locked
  await expect(page.locator('.choice.is-correct, .choice.is-wrong')).toHaveCount(1);
  await page.keyboard.press('Enter'); // Siguiente is focused
  await expect(page.getByTestId('hud-count')).toHaveText(`Pregunta 2 de ${STOPS}`);
  // Scenes fit without page scroll at 1024×600.
  const scroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  expect(scroll).toBeLessThanOrEqual(0);
});

test('every scene meets the layer and prop detail bar', async () => {
  browser = await chromium.launch();
  const page = await (await browser.newContext({ baseURL: BASE })).newPage();
  await page.goto('/');
  await page.getByTestId('start').click();
  await page.getByTestId('no-photo').click();
  await page.getByTestId('confirm-go').click();
  await page.getByTestId('open-eyes').click();
  const seen = new Set<string>();
  for (let i = 0; i < STOPS; i++) {
    await expect(page.getByTestId('hud-count')).toHaveText(`Pregunta ${i + 1} de ${STOPS}`);
    seen.add((await page.locator('svg.scene-svg').getAttribute('data-scene'))!);
    const stats = await page.locator('.scene-svg').evaluate((svg) => ({
      layers: svg.querySelectorAll(':scope > .layer').length,
      // Count distinct drawn groups/shapes in props+mid+fore as a proxy for "8+ props".
      groups: svg.querySelectorAll('.layer-mid g, .layer-props g, .layer-fore g, .layer-back g').length,
    }));
    expect(stats.layers).toBeGreaterThanOrEqual(4);
    expect(stats.groups).toBeGreaterThanOrEqual(8);
    await answer(page, true);
    await page.getByTestId('next').click();
  }
  expect(seen.size).toBe(STOPS); // every stop has its own scene
});
