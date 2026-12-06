import { test, expect, chromium, type Page, type Browser, type BrowserContext } from '@playwright/test';

// Modo en vivo against the in-browser mock backend (?live=mock): no network.
// All pages share one browser context, so they share the mock's localStorage + BroadcastChannel.
const BASE = 'http://localhost:4173';

let browser: Browser;
test.afterEach(async () => {
  await browser?.close();
});

/** The teacher signs in at /profesor (mock password: prueba). */
async function teacherLogin(page: Page, query = '', password = 'prueba') {
  await page.goto(`/profesor?live=mock${query}`);
  await expect(page.getByTestId('host')).toHaveCount(0);
  await page.getByTestId('teacher-pw').fill(password);
  await page.getByTestId('teacher-go').click();
}

async function hostGame(ctx: BrowserContext): Promise<{ host: Page; code: string }> {
  const host = await ctx.newPage();
  host.on('dialog', (d) => d.accept());
  await teacherLogin(host);
  const codeText = await host.getByTestId('host-code').textContent({ timeout: 10_000 });
  const code = codeText!.replace(/\D/g, '');
  expect(code).toMatch(/^\d{6}$/);
  return { host, code };
}

async function joinGame(ctx: BrowserContext, code: string, nick: string, extra = ''): Promise<Page> {
  const p = await ctx.newPage();
  await p.goto(`/?live=mock${extra}`);
  await p.getByTestId('join').click();
  await p.getByTestId('join-code').fill(code);
  await p.getByTestId('join-nick').fill(nick);
  await p.getByTestId('join-go').click();
  await p.getByTestId('no-photo').click();
  await expect(p.getByTestId('confirm-go')).toHaveText(/Ir a la sala/);
  await p.getByTestId('confirm-go').click();
  await expect(p.getByTestId('lobby-title')).toHaveText('Esperando al profesor…');
  return p;
}

/** Answers the current stop (healthy = original option 0). */
async function answer(page: Page, healthy: boolean) {
  const choices = page.locator('.choice');
  await expect(choices).toHaveCount(3);
  const originals = await choices.evaluateAll((els) => els.map((e) => e.getAttribute('data-original')));
  await choices.nth(originals.findIndex((o) => (healthy ? o === '0' : o !== '0'))).click();
}

const points = async (p: Page) => Number((await p.getByTestId('fb-points').locator('strong').textContent())!.replace(/\D/g, ''));

test('host, join with code, speed points, steal chest, podium', async () => {
  browser = await chromium.launch();
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1280, height: 720 } });
  const { host, code } = await hostGame(ctx);

  // Wrong code and duplicate names are explained in Spanish.
  const bad = await ctx.newPage();
  await bad.goto('/?live=mock');
  await bad.getByTestId('join').click();
  await bad.getByTestId('join-code').fill('000000');
  await bad.getByTestId('join-nick').fill('Zed');
  await bad.getByTestId('join-go').click();
  await expect(bad.getByTestId('join-error')).toHaveText(/No existe un juego con ese código/);
  await bad.close();

  // Ana's chests are forced to ¡Robar! so the steal is deterministic.
  const leo = await joinGame(ctx, code, 'Leo');
  const ana = await joinGame(ctx, code, 'Ana', '&mockchest=steal');
  await expect(host.getByTestId('host-count')).toHaveText('2');
  await expect(host.getByTestId('host-players')).toContainText('Leo');
  await expect(leo.getByTestId('lobby-players')).toContainText('Ana');

  await host.getByTestId('host-start').click();
  for (const p of [leo, ana]) {
    await expect(p.getByTestId('hud-count')).toHaveText('Pregunta 1 de 15');
    await expect(p.getByTestId('qtimer')).toBeVisible();
    await expect(p.locator('.help-toggle, [lang="en"]')).toHaveCount(0);
  }

  // Leo answers right away: a fast healthy answer is worth close to 1000.
  await answer(leo, true);
  await expect(leo.getByTestId('fb-points')).toContainText('puntos');
  const leoPts = await points(leo);
  expect(leoPts).toBeGreaterThan(900);
  expect(leoPts).toBeLessThanOrEqual(1000);

  // A wrong answer earns 0.
  await answer(ana, false);
  await expect(ana.getByTestId('fb-points')).toContainText('+0');
  await ana.getByTestId('next').click();
  await expect(ana.getByTestId('hud-count')).toHaveText('Pregunta 2 de 15');

  // Ana's healthy answer opens a chest; she steals 20% of Leo's points.
  await answer(ana, true);
  await expect(ana.getByTestId('chest')).toBeVisible();
  await ana.getByTestId('chest-card-1').click();
  const stolen = Math.floor(leoPts * 0.2);
  await expect(ana.locator('.chest-result')).toHaveText(`Le robaste ${stolen} puntos a Leo.`);
  await ana.getByTestId('chest-done').click();
  await expect(ana.getByTestId('chest')).toHaveCount(0);
  await expect(leo.getByTestId('toast')).toContainText(`¡Ana te robó ${stolen} puntos!`);
  await expect(leo.getByTestId('hud-points')).toHaveText(String(leoPts - stolen));

  // The host sees the leaderboard and the sabotage feed.
  await expect(host.getByTestId('feed')).toContainText(`Ana le robó ${stolen} puntos a Leo`);
  await expect(host.getByTestId('leaderboard')).toContainText('Ana');

  // Teacher ends the game: same winner everywhere.
  const anaTotal = Number((await ana.getByTestId('hud-points').textContent())!.replace(/\D/g, ''));
  const winner = anaTotal > leoPts - stolen ? 'Ana' : 'Leo';
  await host.getByTestId('host-end').click();
  await expect(host.getByTestId('host-winner')).toHaveText(`¡Ganó ${winner}!`);
  for (const p of [leo, ana]) await expect(p.getByTestId('podium-title')).toHaveText(`¡Ganó ${winner}!`);
  await expect(ana.getByTestId('podium-me')).toContainText(winner === 'Ana' ? 'Ganaste' : 'puesto 2');
});

test('20-second timer runs out: 0 points, best answer shown', async () => {
  browser = await chromium.launch();
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1024, height: 600 } });
  const { host, code } = await hostGame(ctx);
  const p = await joinGame(ctx, code, 'Sofi');
  await host.getByTestId('host-start').click();
  await expect(p.getByTestId('hud-count')).toHaveText('Pregunta 1 de 15');
  await expect(p.getByTestId('qtimer-num')).toHaveText(/^(20|19)$/);
  // Install the fake clock now, then jump past 20 s.
  await p.clock.install();
  await p.clock.runFor(21_000);
  await expect(p.locator('.feedback-kicker')).toHaveText('¡Se acabó el tiempo!');
  await expect(p.locator('.choice.is-best')).toHaveCount(1);
  await expect(p.getByTestId('fb-points')).toContainText('+0');
  // Still fits a Chromebook screen without scrolling.
  const scroll = await p.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  expect(scroll).toBeLessThanOrEqual(0);
});

test('finishing all 15 early shows the wait screen', async () => {
  browser = await chromium.launch();
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1280, height: 720 } });
  const { host, code } = await hostGame(ctx);
  const p = await joinGame(ctx, code, 'Mía');
  await host.getByTestId('host-start').click();
  for (let i = 0; i < 15; i++) {
    await expect(p.getByTestId('hud-count')).toHaveText(`Pregunta ${i + 1} de 15`);
    await answer(p, i % 2 === 0);
    await expect(p.getByTestId('fb-points')).not.toHaveText('Enviando…');
    if (await p.getByTestId('chest').count()) {
      await p.getByTestId('chest-card-0').click();
      await p.getByTestId('chest-done').click();
    }
    await p.getByTestId('next').click();
  }
  await expect(p.getByTestId('wait-score')).toBeVisible();
  await expect(p.getByTestId('wait-rank')).toHaveText('Vas en el puesto 1 de 1.');
  await expect(host.getByTestId('leaderboard')).toContainText('Mía');
  await host.getByTestId('host-end').click();
  await expect(p.getByTestId('podium-title')).toHaveText('¡Ganó Mía!');
});

test('the time limit ends the game for everyone', async () => {
  browser = await chromium.launch();
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1280, height: 720 } });
  const host = await ctx.newPage();
  await teacherLogin(host, '&mockdur=6');
  const code = (await host.getByTestId('host-code').textContent())!.replace(/\D/g, '');
  const p = await joinGame(ctx, code, 'Mía');
  await host.getByTestId('host-start').click();
  await expect(host.getByTestId('host-clock')).toHaveText(/^0:0[0-6]$/);
  await answer(p, true);
  // Nobody presses anything: at the buzzer, both screens switch to the podium.
  await expect(host.getByTestId('host-winner')).toHaveText('¡Ganó Mía!', { timeout: 12_000 });
  await expect(p.getByTestId('podium-title')).toHaveText('¡Ganó Mía!', { timeout: 12_000 });
});

test('only the teacher can host: /profesor needs the password', async () => {
  browser = await chromium.launch();
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1024, height: 600 } });
  const p = await ctx.newPage();

  // Students never see a way to host.
  await p.goto('/?live=mock');
  await expect(p.getByTestId('join')).toBeVisible();
  await expect(p.getByText('Crear juego en vivo')).toHaveCount(0);

  // A wrong password is refused, in Spanish.
  await teacherLogin(p, '', 'adivina');
  await expect(p.getByTestId('teacher-error')).toHaveText('Contraseña incorrecta.');
  await expect(p.getByTestId('host-code')).toHaveCount(0);

  // The right one opens the host screen, and the lobby tells students to use the home page.
  await p.getByTestId('teacher-pw').fill('prueba');
  await p.getByTestId('teacher-go').click();
  await expect(p.getByTestId('host-code')).toHaveText(/^\d{3} \d{3}$/);
  await expect(p.locator('.host-url')).not.toContainText('profesor');

  // Reloading forgets the password: back to the login.
  p.on('dialog', (d) => d.accept());
  await p.reload();
  await expect(p.getByTestId('teacher-pw')).toBeVisible();
});

test('the teacher can change the password', async () => {
  browser = await chromium.launch();
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1280, height: 720 } });
  const p = await ctx.newPage();
  await p.goto('/profesor?live=mock');
  await p.getByTestId('teacher-change').click();
  await p.getByTestId('pw-old').fill('prueba');
  await p.getByTestId('pw-new').fill('abc');
  await p.getByTestId('pw-again').fill('abc');
  await p.getByTestId('pw-save').click();
  await expect(p.getByTestId('pw-msg')).toHaveText(/al menos 6/);
  await p.getByTestId('pw-new').fill('mango123');
  await p.getByTestId('pw-again').fill('mango123');
  await p.getByTestId('pw-save').click();
  await expect(p.getByTestId('pw-msg')).toHaveText(/Listo/);

  await teacherLogin(p, '', 'prueba');
  await expect(p.getByTestId('teacher-error')).toHaveText('Contraseña incorrecta.');
  await teacherLogin(p, '', 'mango123');
  await expect(p.getByTestId('host-code')).toBeVisible();
});
