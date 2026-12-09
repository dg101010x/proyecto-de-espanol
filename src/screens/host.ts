import { ICONS, esc, h, type App } from '../app';
import {
  errorCode,
  errorText,
  getBackend,
  isSafeFace,
  sortPlayers,
  type Backend,
  type GameStats,
  type LiveEvent,
  type LiveGame,
  type LivePlayer,
} from '../live/backend';
import { feedLine } from '../live/cards';
import { fmtCode } from './join';
import { fmtClock, pts } from './live';
import { mountPodiumShow } from '../ui/podium';
import { mountMuteButton } from '../ui/sfx';
import { buildSlides, mountStatsPanel } from '../ui/hoststats';
import { forgetTeacherPassword, getTeacherPassword } from './teacher';

const DURATIONS = [5, 8, 10];

/** Teacher's projector screen: code + lobby → live leaderboard and feed → podium. */
export function mountHost(app: App): () => void {
  const total = app.content.stops.length;
  const el = h('section', { class: 'screen screen-host', 'aria-labelledby': 'host-title' });
  el.innerHTML = `<div class="host-loading card card-narrow"><h2 id="host-title" tabindex="-1">Creando el juego…</h2></div>`;
  app.root.append(el);

  let alive = true;
  let backend: Backend;
  let code = '';
  let token = '';
  let game: LiveGame | null = null;
  let players: LivePlayer[] = [];
  const feed: string[] = [];
  /** Every cofre event of this game (the feed only keeps the latest few; the stats need all). */
  const events: LiveEvent[] = [];
  let stats: GameStats = { stops: [], players: [] };
  let panel: ReturnType<typeof mountStatsPanel> | null = null;
  let statsIv = 0;
  /** Face photos shared by the players, by player id (the lobby shows them next to the names). */
  let faces: Record<string, string> = {};
  let facesIv = 0;
  let renderTimer = 0;
  const labels = app.content.stops.map((s) => s.label);
  let phase: 'lobby' | 'playing' | 'ended' | null = null;
  let ending = false;
  let unwatch: () => void = () => {};
  let iv = 0;
  let show: ReturnType<typeof mountPodiumShow> | null = null;
  const offMute = mountMuteButton();

  const nick = (id: string | null) => players.find((p) => p.id === id)?.nickname ?? 'Alguien';
  const endsAt = () => (game?.ends_at ? Date.parse(game.ends_at) - backend.offset : null);

  const onUnload = (e: BeforeUnloadEvent) => {
    if (phase !== 'ended') e.preventDefault();
  };
  window.addEventListener('beforeunload', onUnload);

  async function create(minutes: number) {
    const password = getTeacherPassword();
    if (!password) {
      // Not signed in (e.g. after a reload): back to the teacher login.
      queueMicrotask(() => app.go('teacher'));
      return;
    }
    try {
      backend = await getBackend();
      // Mock-only test hook: ?live=mock&mockdur=<seconds> for a very short game.
      const params = new URLSearchParams(location.search);
      const testDur = params.get('live') === 'mock' ? Number(params.get('mockdur')) : 0;
      const g = await backend.createGame(testDur > 0 ? testDur : minutes * 60, password);
      code = g.code;
      token = g.token;
      unwatch = await backend.watch(code, {
        game: (row) => {
          game = row;
          render();
        },
        players: (list) => {
          players = list;
          scheduleRender();
        },
        event: (e) => {
          events.push(e);
          feed.unshift(feedLine(e.kind, nick(e.actor_id), nick(e.target_id), e.amount ?? 0));
          feed.length = Math.min(feed.length, 8);
          scheduleRender();
        },
      });
      if (!alive) unwatch();
      iv = window.setInterval(tick, 250);
    } catch (e) {
      if (errorCode(e) === 'bad_password') {
        // The password was changed in another tab: sign in again.
        forgetTeacherPassword();
        app.go('teacher');
        return;
      }
      el.innerHTML = `<div class="card card-narrow"><h2 id="host-title" tabindex="-1">No se pudo crear el juego</h2>
        <p class="form-error">${esc(errorText(e))}</p><div class="host-actions"></div></div>`;
      const retry = h('button', { type: 'button', class: 'btn btn-primary' }, `${ICONS.retry}<span>Intentar otra vez</span>`);
      retry.addEventListener('click', () => {
        el.innerHTML = '';
        void create(minutes);
      });
      const back = h('button', { type: 'button', class: 'btn btn-ghost' }, 'Volver');
      back.addEventListener('click', () => app.go('teacher'));
      el.querySelector('.host-actions')!.append(retry, back);
    }
  }

  /** Every 250 ms: the countdown, and ending the game at the buzzer. */
  function tick() {
    const end = endsAt();
    const clock = el.querySelector<HTMLElement>('[data-testid=host-clock]');
    if (end && clock) {
      const left = end - Date.now();
      clock.textContent = fmtClock(left);
      clock.classList.toggle('is-low', left < 30_000);
    }
    if (game?.status === 'playing' && end && Date.now() >= end && !ending) void finish();
  }

  async function finish() {
    ending = true;
    try {
      await backend.endGame(code, token);
    } catch {
      ending = false;
    }
  }

  /**
   * With 30 players, scores change many times a second. While the game runs, redraw at most
   * ~5 times a second (the lobby and the end draw at once).
   */
  function scheduleRender() {
    if (phase !== 'playing') return render();
    if (renderTimer) return;
    renderTimer = window.setTimeout(() => {
      renderTimer = 0;
      render();
    }, 200);
  }

  async function pollStats() {
    try {
      stats = await backend.getStats(code);
      updateStats();
    } catch {
      /* the next poll will try again */
    }
  }

  function updateStats() {
    panel?.update(buildSlides({ players, events, stats, labels }));
  }

  function render() {
    if (!alive || !game) return;
    const next = game.status;
    if (next !== phase) {
      phase = next;
      if (phase === 'lobby') renderLobby();
      if (phase === 'playing') renderPlaying();
      if (phase !== 'lobby') clearInterval(facesIv);
      if (phase !== 'playing') stopStats();
      if (phase === 'ended') renderEnded();
    }
    if (phase === 'lobby') updateLobby();
    if (phase === 'playing') updatePlaying();
    if (phase === 'ended') show?.update(players);
  }

  function renderLobby() {
    // Students join from the home page, never /profesor.
    const url = location.host;
    el.innerHTML = `
      <div class="host-lobby">
        <div class="host-code card">
          <p class="eyebrow">Modo en vivo · Un Día Feliz</p>
          <h2 id="host-title" tabindex="-1">Entra a <span class="host-url">${esc(url)}</span>, toca <strong>Unirse con código</strong> y escribe:</h2>
          <p class="host-code-num" data-testid="host-code" aria-label="Código ${code.split('').join(' ')}">${fmtCode(code)}</p>
          <div class="host-settings">
            <span class="field-label" id="dur-label">Tiempo de juego</span>
            <div class="seg" role="radiogroup" aria-labelledby="dur-label">
              ${DURATIONS.map(
                (m) =>
                  `<button type="button" role="radio" class="seg-btn" data-min="${m}" aria-checked="${game!.duration_s === m * 60}">${m} min</button>`,
              ).join('')}
            </div>
          </div>
          <div class="host-actions"></div>
        </div>
        <div class="host-room card">
          <h3><span data-testid="host-count">0</span> jugadores</h3>
          <ul class="host-players" data-testid="host-players"></ul>
          <p class="host-empty">Esperando a los estudiantes…</p>
        </div>
      </div>`;
    el.querySelectorAll<HTMLButtonElement>('.seg-btn').forEach((b) =>
      b.addEventListener('click', async () => {
        const m = Number(b.dataset.min);
        el.querySelectorAll('.seg-btn').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
        await backend.setDuration(code, token, m * 60).catch(() => {});
      }),
    );
    const start = h(
      'button',
      { type: 'button', class: 'btn btn-primary btn-xl', 'data-testid': 'host-start', disabled: true },
      `<span>Empezar</span>${ICONS.arrow}`,
    );
    start.addEventListener('click', async () => {
      start.disabled = true;
      try {
        await backend.startGame(code, token);
      } catch (e) {
        start.disabled = false;
        alert(errorText(e));
      }
    });
    el.querySelector('.host-actions')!.append(start);
    el.querySelector<HTMLElement>('#host-title')!.focus({ preventScroll: true });
    clearInterval(facesIv);
    facesIv = window.setInterval(() => void loadFaces(), 3000);
    void loadFaces();
  }

  /** Photos are uploaded after a player joins, so look for new ones every few seconds in the lobby. */
  async function loadFaces() {
    try {
      const next = await backend.getFaces(code);
      if (Object.keys(next).length !== Object.keys(faces).length || Object.entries(next).some(([id, f]) => faces[id] !== f)) {
        faces = next;
        if (phase === 'lobby') updateLobby();
        if (phase === 'playing') updatePlaying();
      }
    } catch {
      /* faces are optional: the chips just stay without a photo */
    }
  }

  function updateLobby() {
    el.querySelector('[data-testid=host-count]')!.textContent = String(players.length);
    el.querySelector<HTMLElement>('.host-empty')!.hidden = players.length > 0;
    el.querySelector('.host-players')!.innerHTML = players
      .slice()
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((p) => {
        const face = faces[p.id];
        // Only plain base64 JPEGs get this far (getFaces filters), and the nickname is escaped.
        return `<li class="${face ? 'has-face' : ''}">${face && isSafeFace(face) ? `<img class="chip-face" alt="" src="${face}">` : ''}${esc(p.nickname)}</li>`;
      })
      .join('');
    el.querySelector<HTMLButtonElement>('[data-testid=host-start]')!.disabled = players.length === 0;
  }

  function renderPlaying() {
    // Photos were uploaded in the lobby; fetch them once more in case the lobby screen never saw them.
    void loadFaces();
    el.innerHTML = `
      <div class="host-play">
        <header class="host-bar">
          <span class="host-bar-code">Código <strong>${fmtCode(code)}</strong></span>
          <h2 id="host-title" tabindex="-1" class="sr-only">Juego en marcha</h2>
          <span class="host-clock" data-testid="host-clock" role="timer">—</span>
          <span class="host-bar-actions"></span>
        </header>
        <div class="host-grid">
          <ol class="leaderboard card" aria-label="Clasificación" data-testid="leaderboard"></ol>
          <div class="host-side">
            <div class="stats-slot"></div>
            <section class="feed card" aria-labelledby="feed-title">
              <h3 id="feed-title">¡Cofres!</h3>
              <ul class="feed-list" aria-live="polite" data-testid="feed"></ul>
            </section>
          </div>
        </div>
      </div>`;
    const stop = h('button', { type: 'button', class: 'btn btn-secondary', 'data-testid': 'host-end' }, 'Terminar ahora');
    stop.addEventListener('click', () => {
      if (confirm('¿Terminar el juego ahora?')) void finish();
    });
    el.querySelector('.host-bar-actions')!.append(stop);
    panel?.destroy();
    panel = mountStatsPanel(el.querySelector<HTMLElement>('.stats-slot')!);
    clearInterval(statsIv);
    statsIv = window.setInterval(() => void pollStats(), 5000);
    void pollStats();
    tick();
  }

  function stopStats() {
    clearInterval(statsIv);
    panel?.destroy();
    panel = null;
  }

  function updatePlaying() {
    const board = el.querySelector<HTMLElement>('.leaderboard')!;
    // A full class doesn't fit in one column: 1 column up to 14 players, then 2 (3 past 44),
    // filled top to bottom, with the row height and text size following the room available.
    const cols = players.length > 44 ? 3 : players.length > 14 ? 2 : 1;
    board.style.setProperty('--cols', String(cols));
    board.style.setProperty('--rows', String(Math.max(1, Math.ceil(players.length / cols))));
    board.classList.toggle('is-dense', cols > 1);
    board.innerHTML = sortPlayers(players)
      .map(
        (p, i) => `<li class="lb-row${i < 3 ? ` top-${i + 1}` : ''}">
          <span class="lb-rank">${i + 1}</span>
          ${faces[p.id] && isSafeFace(faces[p.id]) ? `<img class="lb-face" alt="" src="${faces[p.id]}">` : `<span class="lb-face lb-face-none" aria-hidden="true">${esc([...p.nickname][0] ?? '')}</span>`}
          <span class="lb-name">${esc(p.nickname)}${p.shield ? ' <span class="lb-shield" aria-label="Escudo"><svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z" fill="#9FD3E8" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg></span>' : ''}</span>
          <span class="lb-progress" aria-label="${p.answered} de ${total}"><span style="width:${(p.answered / total) * 100}%"></span></span>
          <span class="lb-pts" data-testid="lb-pts">${pts(p.score)}</span>
        </li>`,
      )
      .join('');
    el.querySelector('.feed-list')!.innerHTML = feed.length
      ? feed.map((f) => `<li>${esc(f)}</li>`).join('')
      : '<li class="feed-empty">Aquí vas a ver los robos y sabotajes.</li>';
    updateStats();
  }

  function renderEnded() {
    el.innerHTML = `
      <div class="podium-wrap host-podium">
        <p class="eyebrow">¡Se acabó el tiempo!</p>
        <h2 id="host-title" tabindex="-1" data-testid="host-winner">¿Quién ganó?</h2>
        <div class="podium-board"></div>
        <div class="podium-actions" hidden></div>
      </div>`;
    const title = el.querySelector<HTMLElement>('#host-title')!;
    const actions = el.querySelector<HTMLElement>('.podium-actions')!;
    const again = h('button', { type: 'button', class: 'btn btn-primary btn-xl', 'data-testid': 'host-new' }, `${ICONS.retry}<span>Nuevo juego</span>`);
    again.addEventListener('click', () => app.go('host'));
    const home = h('button', { type: 'button', class: 'btn btn-ghost' }, 'Volver al inicio');
    home.addEventListener('click', () => app.go('start'));
    actions.append(again, home);
    title.focus({ preventScroll: true });

    const board = el.querySelector<HTMLElement>('.podium-board')!;
    // Faces are optional: if they can't load, the podium uses the sun face.
    void backend
      .getFaces(code)
      .catch(() => ({}))
      .then((faces) => {
        if (!alive || phase !== 'ended') return;
        show = mountPodiumShow(board, {
          players,
          faces,
          onReveal: (w) => (title.textContent = w ? `¡Ganó ${w.nickname}!` : 'Fin del juego'),
          onDone: () => (actions.hidden = false),
        });
      });
  }

  void create(8);

  return () => {
    alive = false;
    clearInterval(iv);
    show?.destroy();
    offMute();
    clearTimeout(renderTimer);
    clearInterval(facesIv);
    stopStats();
    unwatch();
    window.removeEventListener('beforeunload', onUnload);
  };
}
