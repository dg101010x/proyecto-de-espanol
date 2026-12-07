import { ICONS, esc, h, type App } from '../app';
import { avatarSvg } from '../avatar/Avatar';
import { mountPodiumShow } from '../ui/podium';
import { sortPlayers } from '../live/backend';
import { leaveLive } from '../live/player';
import { resetDay } from '../state';
import { fmtCode } from './join';

export const fmtClock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export const pts = (n: number) => n.toLocaleString('es');

/** Student waiting for the teacher to press Empezar. */
export function mountLobby(app: App): () => void {
  const s = app.state.live!;
  const el = h('section', { class: 'screen screen-lobby', 'aria-labelledby': 'lobby-title' });
  el.innerHTML = `
    <div class="lobby-me">
      ${avatarSvg({ faceUrl: app.state.faceUrl, outfit: 'casual', mood: 'happy', label: 'Tu personaje' })}
      <p class="lobby-nick">${esc(s.nickname)}</p>
    </div>
    <div class="lobby-copy">
      <p class="eyebrow">Juego ${fmtCode(s.code)}</p>
      <h2 id="lobby-title" tabindex="-1" data-testid="lobby-title">Esperando al profesor…</h2>
      <p class="lede">Cuando empiece el juego, tienes <strong>20 segundos</strong> por pregunta. Responde rápido para ganar más puntos. En 3 preguntas secretas, una respuesta correcta abre un <strong>cofre</strong>.</p>
      <ul class="lobby-players" aria-label="Jugadores en la sala" data-testid="lobby-players"></ul>
    </div>`;
  const list = el.querySelector<HTMLElement>('.lobby-players')!;

  const update = () => {
    if (s.game?.status === 'playing' && !s.isOver()) {
      resetDay(app.state, app.content);
      app.go('stop');
      return;
    }
    list.innerHTML = s.players
      .slice()
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((p) => `<li class="${p.id === s.id ? 'is-me' : ''}">${esc(p.nickname)}</li>`)
      .join('');
  };
  app.root.append(el);
  const off = s.onChange(update);
  update();
  return off;
}

/** Student finished all questions before the buzzer. */
export function mountWait(app: App): () => void {
  const s = app.state.live!;
  const el = h('section', { class: 'screen screen-wait', 'aria-labelledby': 'wait-title' });
  el.innerHTML = `
    <div class="card card-narrow wait-card">
      <p class="eyebrow">Juego ${fmtCode(s.code)}</p>
      <h2 id="wait-title" tabindex="-1">¡Terminaste tu día!</h2>
      <p class="wait-score"><span data-testid="wait-score"></span> <span>puntos</span></p>
      <p class="wait-rank" data-testid="wait-rank"></p>
      <p class="lede">Espera a que se acabe el tiempo. ¡Cuidado, todavía te pueden robar puntos!</p>
      <p class="wait-clock">Tiempo: <strong data-testid="wait-clock"></strong></p>
    </div>`;
  const score = el.querySelector<HTMLElement>('[data-testid=wait-score]')!;
  const rank = el.querySelector<HTMLElement>('[data-testid=wait-rank]')!;
  const clock = el.querySelector<HTMLElement>('[data-testid=wait-clock]')!;
  const update = () => {
    score.textContent = pts(s.me()?.score ?? 0);
    rank.textContent = `Vas en el puesto ${s.rank()} de ${s.players.length}.`;
    const end = s.endsAt();
    clock.textContent = end ? fmtClock(end - Date.now()) : '—';
  };
  app.root.append(el);
  const off = s.onChange(update);
  const iv = setInterval(update, 500);
  update();
  return () => {
    off();
    clearInterval(iv);
  };
}

/** End of a live game, on a student's device: the same podium show as the projector. */
export function mountPodium(app: App): () => void {
  const s = app.state.live!;
  const el = h('section', { class: 'screen screen-podium', 'aria-labelledby': 'podium-title' });
  el.innerHTML = `
    <div class="podium-wrap">
      <p class="eyebrow">¡Se acabó el tiempo!</p>
      <h2 id="podium-title" tabindex="-1" data-testid="podium-title">¿Quién ganó?</h2>
      <div class="podium-board"></div>
      <p class="podium-me" data-testid="podium-me" hidden></p>
      <div class="podium-actions" hidden></div>
    </div>`;
  const title = el.querySelector<HTMLElement>('#podium-title')!;
  const board = el.querySelector<HTMLElement>('.podium-board')!;
  const mine = el.querySelector<HTMLElement>('.podium-me')!;
  const actions = el.querySelector<HTMLElement>('.podium-actions')!;
  let alive = true;
  let show: ReturnType<typeof mountPodiumShow> | null = null;

  const myLine = () => {
    const place = sortPlayers(s.players).findIndex((p) => p.id === s.id) + 1;
    const score = pts(s.me()?.score ?? 0);
    mine.textContent =
      place === 1 ? `¡Felicidades! Ganaste con ${score} puntos.` : `Quedaste en el puesto ${place} con ${score} puntos.`;
  };

  const back = h(
    'button',
    { type: 'button', class: 'btn btn-primary btn-xl', 'data-testid': 'podium-home' },
    `${ICONS.retry}<span>Volver al inicio</span>`,
  );
  back.addEventListener('click', () => {
    leaveLive(app);
    app.go('start');
  });
  actions.append(back);
  app.root.append(el);

  void s.backend
    .getFaces(s.code)
    .catch(() => ({}))
    .then((faces) => {
      if (!alive) return;
      show = mountPodiumShow(board, {
        players: s.players,
        faces,
        meId: s.id,
        myFace: app.state.faceUrl,
        onReveal: (w) => {
          title.textContent = w ? `¡Ganó ${w.nickname}!` : 'Fin del juego';
          myLine();
        },
        onDone: () => {
          mine.hidden = false;
          actions.hidden = false;
        },
      });
    });

  // Scores can settle for a moment after the buzzer (a last steal).
  const off = s.onChange(() => show?.update(s.players));
  return () => {
    alive = false;
    off();
    show?.destroy();
  };
}
