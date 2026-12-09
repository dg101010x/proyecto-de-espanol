// Kahoot-style podium: 3rd, then 2nd, then (after a drumroll) 1st rise up as full-body
// avatars with the players' faces, then the top 3 dance. Used on the teacher's projector
// and on each student's screen.
import { esc, reducedMotion } from '../app';
import { avatarSvg } from '../avatar/Avatar';
import { sortPlayers, type LivePlayer } from '../live/backend';
import { confetti } from './confetti';
import { sfx } from './sfx';

export interface PodiumShowOptions {
  players: LivePlayer[];
  /** Uploaded faces by player id (small JPEG data URLs). */
  faces: Record<string, string>;
  /** This device's player, highlighted; their in-memory photo is used for their own face. */
  meId?: string;
  myFace?: string | null;
  /** Called when 1st place is revealed, with the winner (or null when nobody played). */
  onReveal?: (winner: LivePlayer | null) => void;
  /** Called when the whole show is over (buttons can appear). */
  onDone?: () => void;
}

const pts = (n: number) => n.toLocaleString('es');

export function mountPodiumShow(container: HTMLElement, o: PodiumShowOptions) {
  let players = o.players;
  const timers: number[] = [];
  let revealed = false;
  const wrap = document.createElement('div');
  wrap.className = 'pshow';
  wrap.innerHTML = `
    <p class="pshow-intro" aria-hidden="true">¡Y el podio es…!</p>
    <ol class="podium pshow-podium" aria-label="Podio">
      ${[2, 1, 3].map((n) => `<li class="podium-step place-${n}" data-testid="podium-${n}"></li>`).join('')}
    </ol>
    <div class="pshow-rest"></div>`;
  container.append(wrap);
  const steps = new Map([1, 2, 3].map((n) => [n, wrap.querySelector<HTMLElement>(`.place-${n}`)!]));
  const rest = wrap.querySelector<HTMLElement>('.pshow-rest')!;

  const faceFor = (p: LivePlayer) => (p.id === o.meId && o.myFace ? o.myFace : o.faces[p.id] ?? null);

  /** Fills (or refreshes) the steps; keeps the avatar if the same player is still there. */
  function render() {
    const ranked = sortPlayers(players);
    for (const n of [1, 2, 3]) {
      const step = steps.get(n)!;
      const p = ranked[n - 1];
      step.classList.toggle('is-empty', !p);
      step.classList.toggle('is-me', !!p && p.id === o.meId);
      if (!p) {
        step.innerHTML = `<span class="podium-block"><span>${n}</span></span>`;
        delete step.dataset.player;
        continue;
      }
      if (step.dataset.player !== p.id) {
        step.dataset.player = p.id;
        step.innerHTML = `
          <span class="podium-avatar">${avatarSvg({ faceUrl: faceFor(p), outfit: 'sport', mood: 'happy', label: p.nickname })}</span>
          <span class="podium-name"></span>
          <span class="podium-pts"></span>
          <span class="podium-block"><span>${n}</span></span>`;
      }
      step.querySelector('.podium-name')!.textContent = p.nickname;
      step.querySelector('.podium-pts')!.textContent = `${pts(p.score)} puntos`;
    }
    rest.innerHTML = ranked.length > 3
      ? `<ol class="rank-rest" start="4">${ranked
          .slice(3)
          .map(
            (p, i) =>
              `<li class="${p.id === o.meId ? 'is-me' : ''}"><span class="rank">${i + 4}</span><span class="name">${esc(p.nickname)}</span><span class="pts">${pts(p.score)}</span></li>`,
          )
          .join('')}</ol>`
      : '';
  }

  const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
  const show = (n: number) => steps.get(n)!.classList.add('is-shown');

  function finish() {
    if (revealed) return;
    revealed = true;
    [1, 2, 3].forEach(show);
    wrap.classList.remove('is-dim');
    wrap.classList.add('is-revealed');
    o.onReveal?.(sortPlayers(players)[0] ?? null);
  }

  render();
  const ranked = sortPlayers(players);
  if (reducedMotion()) {
    finish();
    wrap.classList.add('is-done');
    o.onDone?.();
  } else {
    wrap.classList.add('is-intro');
    sfx.drumroll(1300);
    at(1400, () => {
      wrap.classList.remove('is-intro');
      if (ranked[2]) sfx.pop();
      show(3);
    });
    at(2500, () => {
      if (ranked[1]) sfx.pop();
      show(2);
    });
    at(3500, () => {
      wrap.classList.add('is-dim');
      sfx.drumroll(1500);
    });
    at(5100, () => {
      finish();
      if (ranked[0]) {
        sfx.fanfare();
        confetti(110);
      }
    });
    at(5900, () => {
      wrap.classList.add('is-done');
      o.onDone?.();
    });
  }

  return {
    /** Late score changes (a last steal) update names and points without replaying the show. */
    update(next: LivePlayer[]) {
      players = next;
      render();
      if (revealed) o.onReveal?.(sortPlayers(players)[0] ?? null);
    },
    destroy() {
      timers.forEach(clearTimeout);
      wrap.remove();
    },
  };
}
