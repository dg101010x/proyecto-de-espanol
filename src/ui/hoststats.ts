// The teacher's class stats: most-missed questions, top stealers, most hacked, fastest and
// healthiest. `buildSlides` is pure (players + events + server totals in, rows out) and
// `mountStatsPanel` shows one slide at a time, rotating on its own so it reads from the back of
// the room; clicking a dot pins a slide.
import { esc } from '../app';
import type { GameStats, LiveEvent, LivePlayer } from '../live/backend';

export interface StatRow {
  name: string;
  value: string;
  sub?: string;
  /** 0–100: draws a bar under the row. */
  pct?: number;
}

export interface StatSlide {
  id: 'missed' | 'steals' | 'hacked' | 'fast' | 'healthy';
  title: string;
  empty: string;
  rows: StatRow[];
}

const ATTACKS = new Set(['steal', 'swap', 'sleepy', 'half', 'fast']);
const TOP = 5;

export interface StatInput {
  players: LivePlayer[];
  events: LiveEvent[];
  stats: GameStats;
  /** Short name of each question, by index. */
  labels: string[];
}

export function buildSlides({ players, events, stats, labels }: StatInput): StatSlide[] {
  const nick = (id: string | null) => players.find((p) => p.id === id)?.nickname ?? 'Alguien';

  const missed: StatRow[] = stats.stops
    .filter((s) => s.missed > 0)
    .sort((a, b) => b.missed - a.missed || b.missed / b.n - a.missed / a.n || a.stop - b.stop)
    .slice(0, TOP)
    .map((s) => ({
      name: labels[s.stop] ?? `Pregunta ${s.stop + 1}`,
      value: `${Math.round((100 * s.missed) / s.n)} %`,
      sub: `${s.missed} de ${s.n} fallaron`,
      pct: (100 * s.missed) / s.n,
    }));

  // Landed attacks only: a blocked one has its own event kind.
  const stealers = new Map<string, { n: number; pts: number }>();
  const hits = new Map<string, { n: number; lost: number }>();
  for (const e of events) {
    if (e.kind === 'steal' && e.actor_id) {
      const s = stealers.get(e.actor_id) ?? { n: 0, pts: 0 };
      s.n++;
      s.pts += e.amount ?? 0;
      stealers.set(e.actor_id, s);
    }
    if (ATTACKS.has(e.kind) && e.target_id) {
      const h = hits.get(e.target_id) ?? { n: 0, lost: 0 };
      h.n++;
      if (e.kind === 'steal') h.lost += e.amount ?? 0;
      hits.set(e.target_id, h);
    }
  }
  const steals: StatRow[] = [...stealers]
    .sort((a, b) => b[1].n - a[1].n || b[1].pts - a[1].pts)
    .slice(0, TOP)
    .map(([id, s]) => ({ name: nick(id), value: String(s.n), sub: `${s.pts.toLocaleString('es')} puntos robados` }));
  const hacked: StatRow[] = [...hits]
    .sort((a, b) => b[1].n - a[1].n || b[1].lost - a[1].lost)
    .slice(0, TOP)
    .map(([id, h]) => ({
      name: nick(id),
      value: String(h.n),
      sub: h.lost > 0 ? `${h.lost.toLocaleString('es')} puntos perdidos` : 'sabotajes recibidos',
    }));

  const fast: StatRow[] = stats.players
    .filter((s) => s.ok >= 2 && s.avg_ms !== null)
    .sort((a, b) => a.avg_ms! - b.avg_ms!)
    .slice(0, TOP)
    .map((s) => ({ name: nick(s.id), value: `${(s.avg_ms! / 1000).toFixed(1)} s`, sub: `${s.ok} respuestas correctas` }));

  const healthy: StatRow[] = players
    .filter((p) => p.answered > 0)
    .sort((a, b) => b.healthy - a.healthy || a.answered - b.answered || a.nickname.localeCompare(b.nickname))
    .slice(0, TOP)
    .map((p) => ({
      name: p.nickname,
      value: `${p.healthy} de ${p.answered}`,
      sub: `${Math.round((100 * p.healthy) / p.answered)} % saludables`,
      pct: (100 * p.healthy) / p.answered,
    }));

  return [
    { id: 'missed', title: 'Preguntas más falladas', empty: 'Todavía nadie falló una pregunta.', rows: missed },
    { id: 'steals', title: 'Los que más roban', empty: 'Todavía nadie robó puntos.', rows: steals },
    { id: 'hacked', title: 'Los más atacados', empty: 'Todavía nadie recibió un ataque.', rows: hacked },
    { id: 'fast', title: 'Los más rápidos', empty: 'Faltan respuestas correctas.', rows: fast },
    { id: 'healthy', title: 'Los más saludables', empty: 'Faltan respuestas.', rows: healthy },
  ];
}

export const ROTATE_MS = 8000;

export function mountStatsPanel(container: HTMLElement) {
  const el = document.createElement('section');
  el.className = 'stats card';
  el.setAttribute('aria-labelledby', 'stats-title');
  el.dataset.testid = 'stats';
  el.innerHTML = `
    <header class="stats-head">
      <h3 id="stats-title" data-testid="stats-title"></h3>
      <div class="stats-dots" role="group" aria-label="Estadísticas"></div>
    </header>
    <ol class="stats-rows" data-testid="stats-rows"></ol>`;
  container.append(el);
  const title = el.querySelector<HTMLElement>('#stats-title')!;
  const dots = el.querySelector<HTMLElement>('.stats-dots')!;
  const rows = el.querySelector<HTMLElement>('.stats-rows')!;

  let slides: StatSlide[] = [];
  let index = 0;
  let pinned: number | null = null;
  let shown = '';
  let dotsSig = '';

  function render() {
    const s = slides[index];
    if (!s) return;
    title.textContent = s.title;
    el.dataset.slide = s.id;
    rows.innerHTML = s.rows.length
      ? s.rows
          .map(
            (r, i) => `<li class="stat-row" data-testid="stat-row">
              <span class="stat-rank">${i + 1}</span>
              <span class="stat-name">${esc(r.name)}</span>
              <span class="stat-value">${esc(r.value)}</span>
              <span class="stat-sub">${esc(r.sub ?? '')}</span>
              ${r.pct === undefined ? '' : `<span class="stat-bar" aria-hidden="true"><span style="width:${Math.max(3, Math.min(100, r.pct))}%"></span></span>`}
            </li>`,
          )
          .join('')
      : `<li class="stat-empty">${esc(s.empty)}</li>`;
    if (shown !== s.id) {
      shown = s.id;
      rows.classList.remove('is-enter');
      void rows.offsetWidth; // restart the slide-in animation
      rows.classList.add('is-enter');
    }
    // Only rebuild the dots when they change, so keyboard focus on one isn't lost mid-click.
    const sig = `${slides.map((d) => d.id).join()}|${index}|${pinned}`;
    if (sig === dotsSig) return;
    dotsSig = sig;
    const hadFocus = dots.contains(document.activeElement);
    dots.innerHTML = slides
      .map(
        (d, i) =>
          `<button type="button" class="stats-dot${i === index ? ' is-current' : ''}" data-i="${i}" data-testid="stat-dot-${d.id}" aria-label="${esc(d.title)}" aria-pressed="${pinned === i}"></button>`,
      )
      .join('');
    if (hadFocus) dots.querySelector<HTMLButtonElement>(`.stats-dot[data-i="${index}"]`)?.focus();
  }

  dots.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.stats-dot');
    if (!b) return;
    const i = Number(b.dataset.i);
    pinned = pinned === i ? null : i; // click the pinned dot again to resume rotating
    index = i;
    render();
  });

  /** Next slide that has something to show (or stay put when none do). */
  function advance() {
    if (pinned !== null || slides.length < 2) return;
    for (let step = 1; step <= slides.length; step++) {
      const i = (index + step) % slides.length;
      if (slides[i].rows.length) {
        index = i;
        break;
      }
    }
    render();
  }
  const iv = window.setInterval(advance, ROTATE_MS);

  return {
    update(next: StatSlide[]) {
      const first = slides.length === 0;
      slides = next;
      // Open on the first slide with data.
      if (first) index = Math.max(0, slides.findIndex((s) => s.rows.length));
      render();
    },
    destroy() {
      clearInterval(iv);
      el.remove();
    },
  };
}
