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

async function joinGame(ctx: BrowserContext, code: string, nick: string, extra = '', photo = false): Promise<Page> {
  const p = await ctx.newPage();
  await p.goto(`/?live=mock${extra}`);
  await p.getByTestId('join').click();
  await p.getByTestId('join-code').fill(code);
  await p.getByTestId('join-nick').fill(nick);
  await p.getByTestId('join-go').click();
  if (photo) {
    await p.getByTestId('use-camera').click();
    await expect(p.getByTestId('shoot')).toBeEnabled({ timeout: 15_000 });
    await p.getByTestId('shoot').click();
    await expect(p.getByTestId('share-face')).toBeChecked({ timeout: 10_000 });
  } else {
    await p.getByTestId('no-photo').click();
  }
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
  await expect(host.getByTestId('host-winner')).toHaveText(`¡Ganó ${winner}!`, { timeout: 15_000 });
  for (const p of [leo, ana]) await expect(p.getByTestId('podium-title')).toHaveText(`¡Ganó ${winner}!`, { timeout: 15_000 });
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
  await expect(p.getByTestId('podium-title')).toHaveText('¡Ganó Mía!', { timeout: 15_000 });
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
  await expect(host.getByTestId('host-winner')).toHaveText('¡Ganó Mía!', { timeout: 20_000 });
  await expect(p.getByTestId('podium-title')).toHaveText('¡Ganó Mía!', { timeout: 20_000 });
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

const FAKE_CAMERA = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'];

test('podium: faces on the projector, 3rd → 2nd → 1st, then the top 3 dance', async () => {
  browser = await chromium.launch({ args: FAKE_CAMERA });
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1366, height: 768 }, permissions: ['camera'] });
  const { host, code } = await hostGame(ctx);
  // Ana and Leo share their faces; Sofi opts out (the projector shows the sun face for her).
  const ana = await joinGame(ctx, code, 'Ana', '', true);
  const leo = await joinGame(ctx, code, 'Leo', '', true);
  const sofi = await ctx.newPage();
  await sofi.goto('/?live=mock');
  await sofi.getByTestId('join').click();
  await sofi.getByTestId('join-code').fill(code);
  await sofi.getByTestId('join-nick').fill('Sofi');
  await sofi.getByTestId('join-go').click();
  await sofi.getByTestId('use-camera').click();
  await expect(sofi.getByTestId('shoot')).toBeEnabled({ timeout: 15_000 });
  await sofi.getByTestId('shoot').click();
  await sofi.getByTestId('share-face').uncheck();
  await sofi.getByTestId('confirm-go').click();
  await expect(sofi.getByTestId('lobby-title')).toBeVisible();

  // Scores: Ana 1st (two fast answers), Leo 2nd (one), Sofi 3rd (zero).
  await host.getByTestId('host-start').click();
  await answer(ana, true);
  await expect(ana.getByTestId('fb-points')).toContainText('puntos');
  if (await ana.getByTestId('chest').count()) {
    await ana.getByTestId('chest-card-0').click();
    await ana.getByTestId('chest-done').click();
  }
  await ana.getByTestId('next').click();
  await expect(ana.getByTestId('hud-count')).toHaveText('Pregunta 2 de 15');
  await answer(ana, true);
  await expect(ana.getByTestId('fb-points')).toContainText('puntos');
  await answer(leo, true);
  await expect(leo.getByTestId('fb-points')).toContainText('puntos');
  await expect(sofi.getByTestId('hud-count')).toHaveText('Pregunta 1 de 15');

  await host.getByTestId('host-end').click();
  const step = (n: number) => host.getByTestId(`podium-${n}`);
  // The reveal: 3rd first, 1st last.
  await expect(step(3)).toHaveClass(/is-shown/, { timeout: 4_000 });
  await expect(step(1)).not.toHaveClass(/is-shown/);
  await expect(step(2)).toHaveClass(/is-shown/, { timeout: 4_000 });
  await expect(step(1)).not.toHaveClass(/is-shown/);
  await expect(host.getByTestId('host-winner')).toHaveText('¿Quién ganó?');
  await expect(step(1)).toHaveClass(/is-shown/, { timeout: 6_000 });
  await expect(host.getByTestId('host-winner')).toHaveText(/^¡Ganó (Ana|Leo)!$/);
  await expect(host.locator('.pshow')).toHaveClass(/is-revealed/);

  // Full-body avatars: uploaded faces are photos; the opted-out player keeps the sun face.
  const sofiStep = host.locator('.podium-step', { hasText: 'Sofi' });
  await expect(sofiStep.locator('svg.avatar image')).toHaveCount(0);
  for (const nick of ['Ana', 'Leo']) {
    const img = host.locator('.podium-step', { hasText: nick }).locator('svg.avatar image');
    await expect(img).toHaveCount(1);
    expect(await img.getAttribute('href')).toMatch(/^data:image\/jpeg;base64,/);
  }
  // The top 3 dance (a running CSS animation on the body).
  const dancing = await host.locator('.podium-step.place-1 .av-body').evaluate((e) => getComputedStyle(e).animationName);
  expect(dancing).toBe('dance-bounce');
  await expect(host.getByTestId('host-new')).toBeVisible({ timeout: 3_000 });

  // A student's own screen shows the same show, with their own photo.
  await expect(ana.getByTestId('podium-me')).toBeVisible({ timeout: 10_000 });
  await expect(ana.locator('.podium-step.is-me svg.avatar image')).toHaveCount(1);

  // The mute button is there for live players and the host.
  const mute = host.getByTestId('mute');
  await expect(mute).toHaveAttribute('aria-pressed', 'false');
  await mute.click();
  await expect(mute).toHaveAttribute('aria-pressed', 'true');
});

test('podium with reduced motion: everything at once, no dancing', async () => {
  browser = await chromium.launch();
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1024, height: 600 }, reducedMotion: 'reduce' });
  const { host, code } = await hostGame(ctx);
  const p = await joinGame(ctx, code, 'Mía');
  await host.getByTestId('host-start').click();
  await answer(p, true);
  await expect(p.getByTestId('fb-points')).toContainText('puntos');
  await host.getByTestId('host-end').click();
  await expect(host.getByTestId('host-winner')).toHaveText('¡Ganó Mía!', { timeout: 2_000 });
  await expect(host.getByTestId('podium-1')).toHaveClass(/is-shown/);
  const anim = await host.locator('.podium-step.place-1 .av-body').evaluate((e) => getComputedStyle(e).animationName);
  expect(anim).toBe('none');
});

test('cofre: a sabotage shows the "hackeaste" stamp', async () => {
  browser = await chromium.launch();
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1280, height: 720 } });
  const { host, code } = await hostGame(ctx);
  const leo = await joinGame(ctx, code, 'Leo');
  const ana = await joinGame(ctx, code, 'Ana', '&mockchest=sleepy');
  await host.getByTestId('host-start').click();
  await answer(ana, true);
  await expect(ana.getByTestId('chest')).toBeVisible();
  await ana.getByTestId('chest-card-0').click();
  // Suspense first, then the reveal.
  await expect(ana.locator('.chest-dialog')).toHaveClass(/is-suspense/);
  await expect(ana.getByTestId('chest-stamp')).toHaveText('¡Hackeaste a Leo!');
  await expect(ana.locator('.chest-dialog')).toHaveClass(/is-hacked/);
  await expect(leo.getByTestId('toast')).toHaveClass(/is-hacked/);
});

test('teacher stats: most-missed questions, top stealers, most hacked, healthiest', async () => {
  browser = await chromium.launch();
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1366, height: 768 } });
  const { host, code } = await hostGame(ctx);
  const leo = await joinGame(ctx, code, 'Leo');
  const ana = await joinGame(ctx, code, 'Ana', '&mockchest=steal');
  await host.getByTestId('host-start').click();
  await expect(host.getByTestId('stats')).toBeVisible();

  // Question 1: Leo gets it right, Ana misses. Question 2: Ana is right (and steals from Leo), Leo misses.
  await answer(leo, true);
  await expect(leo.getByTestId('fb-points')).toContainText('puntos');
  await answer(ana, false);
  await expect(ana.getByTestId('fb-points')).toContainText('+0');
  await ana.getByTestId('next').click();
  await expect(ana.getByTestId('hud-count')).toHaveText('Pregunta 2 de 15');
  await answer(ana, true);
  await expect(ana.getByTestId('chest')).toBeVisible();
  await ana.getByTestId('chest-card-0').click();
  await expect(ana.locator('.chest-result')).toContainText('Le robaste');
  await ana.getByTestId('chest-done').click();
  await leo.getByTestId('next').click();
  await expect(leo.getByTestId('hud-count')).toHaveText('Pregunta 2 de 15');
  await answer(leo, false);
  await expect(leo.getByTestId('fb-points')).toContainText('+0');

  // Clicking a dot pins that list (the panel rotates by itself otherwise). Totals refresh every 5 s.
  const rows = host.getByTestId('stat-row');
  await host.getByTestId('stat-dot-missed').click();
  await expect(host.getByTestId('stats-title')).toHaveText('Preguntas más falladas');
  await expect(rows).toHaveCount(2, { timeout: 15_000 });
  await expect(rows.first()).toContainText('1 de 2 fallaron');
  await expect(rows.first()).toContainText('50 %');

  await host.getByTestId('stat-dot-steals').click();
  await expect(host.getByTestId('stats-title')).toHaveText('Los que más roban');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('Ana');
  await expect(rows.first()).toContainText('puntos robados');

  await host.getByTestId('stat-dot-hacked').click();
  await expect(rows.first()).toContainText('Leo');

  // Nobody has two right answers yet, so there's no "fastest" list.
  await host.getByTestId('stat-dot-fast').click();
  await expect(host.getByTestId('stats-rows')).toContainText('Faltan respuestas correctas.');

  await host.getByTestId('stat-dot-healthy').click();
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText('1 de 2');
});

test('teacher screen: a full class of 30 fits one screen, readable', async () => {
  browser = await chromium.launch();
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1366, height: 768 } });
  const host = await ctx.newPage();
  host.on('dialog', (d) => d.accept());
  await teacherLogin(host, '&mockbots=30'); // test hook: 30 fake players join when the game starts
  const code = (await host.getByTestId('host-code').textContent())!.replace(/\D/g, '');
  await joinGame(ctx, code, 'Yo');
  await host.getByTestId('host-start').click();

  const rows = host.locator('.lb-row');
  await expect(rows).toHaveCount(31);
  await expect(host.getByTestId('stats')).toBeVisible();

  // Two columns, nothing cut off, no scrolling, and every row tall enough to read.
  const box = await host.evaluate(() => {
    const board = document.querySelector('.leaderboard')!.getBoundingClientRect();
    const rs = [...document.querySelectorAll('.lb-row')].map((r) => r.getBoundingClientRect());
    return {
      cols: new Set(rs.map((r) => Math.round(r.left))).size,
      minH: Math.min(...rs.map((r) => r.height)),
      lastBottom: Math.max(...rs.map((r) => r.bottom)),
      boardBottom: board.bottom,
      fontPx: parseFloat(getComputedStyle(document.querySelector('.lb-name')!).fontSize),
      scrollH: document.documentElement.scrollHeight,
      innerH: window.innerHeight,
    };
  });
  expect(box.cols).toBe(2);
  expect(box.minH).toBeGreaterThanOrEqual(28);
  expect(box.fontPx).toBeGreaterThanOrEqual(14);
  expect(box.lastBottom).toBeLessThanOrEqual(box.boardBottom + 1);
  expect(box.scrollH).toBeLessThanOrEqual(box.innerH);
});

test('lobby: the teacher sees shared faces next to the names, not for someone who opts out', async () => {
  browser = await chromium.launch({ args: FAKE_CAMERA });
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1366, height: 768 }, permissions: ['camera'] });
  const { host, code } = await hostGame(ctx);
  await joinGame(ctx, code, 'Ana', '', true);
  const sofi = await ctx.newPage();
  await sofi.goto('/?live=mock');
  await sofi.getByTestId('join').click();
  await sofi.getByTestId('join-code').fill(code);
  await sofi.getByTestId('join-nick').fill('Sofi');
  await sofi.getByTestId('join-go').click();
  await sofi.getByTestId('use-camera').click();
  await expect(sofi.getByTestId('shoot')).toBeEnabled({ timeout: 15_000 });
  await sofi.getByTestId('shoot').click();
  await sofi.getByTestId('share-face').uncheck();
  await sofi.getByTestId('confirm-go').click();
  await expect(sofi.getByTestId('lobby-title')).toBeVisible();

  const chips = host.getByTestId('host-players').locator('li');
  await expect(chips).toHaveCount(2);
  // Photos arrive a moment after the name (the lobby looks every 3 s).
  await expect(chips.filter({ hasText: 'Ana' }).locator('img.chip-face')).toHaveCount(1, { timeout: 10_000 });
  await expect(chips.filter({ hasText: 'Ana' }).locator('img.chip-face')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await expect(chips.filter({ hasText: 'Sofi' }).locator('img')).toHaveCount(0);

  // The same photos carry over to the live leaderboard; the one who opted out gets an initial.
  await host.getByTestId('host-start').click();
  const rows = host.getByTestId('leaderboard').locator('li');
  await expect(rows).toHaveCount(2);
  await expect(rows.filter({ hasText: 'Ana' }).locator('img.lb-face')).toHaveAttribute('src', /^data:image\/jpeg;base64,/, { timeout: 10_000 });
  await expect(rows.filter({ hasText: 'Sofi' }).locator('img')).toHaveCount(0);
  await expect(rows.filter({ hasText: 'Sofi' }).locator('.lb-face-none')).toHaveText('S');
});

test('a nickname made to break out of an HTML attribute stays plain text on the podium', async () => {
  browser = await chromium.launch();
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width: 1366, height: 768 } });
  const { host, code } = await hostGame(ctx);
  const nick = '"onclick=alert(1'; // fits the name field (15 characters) and would have broken out of the attribute
  await joinGame(ctx, code, nick);
  await host.getByTestId('host-start').click();
  await host.getByTestId('host-end').click();
  const avatar = host.getByTestId('podium-1').locator('svg').first();
  await expect(avatar).toBeVisible({ timeout: 10_000 });
  await expect(avatar).toHaveAttribute('aria-label', nick);
  await expect(host.locator('[onclick]')).toHaveCount(0);
});
