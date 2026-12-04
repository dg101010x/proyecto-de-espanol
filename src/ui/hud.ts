import { esc, h, type App } from '../app';
import { helpToggle } from './helpToggle';

/** Parses "7:30 a. m." → minutes since midnight, for the clock hands. */
export function parseTime(t: string): number {
  const m = /(\d{1,2}):(\d{2})\s*([ap])/i.exec(t);
  if (!m) return 0;
  let hr = Number(m[1]) % 12;
  if (m[3].toLowerCase() === 'p') hr += 12;
  return hr * 60 + Number(m[2]);
}

export interface Hud {
  el: HTMLElement;
  update(stopIndex: number): void;
  showDelta(delta: number): void;
}

export function createHud(app: App): Hud {
  const { content, state } = app;
  const total = content.stops.length;
  const el = h('header', { class: 'hud', 'aria-label': 'Tu progreso' });

  el.innerHTML = `
    <div class="hud-time">
      <svg class="hud-clock" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="17" fill="#FFFAF0" stroke="currentColor" stroke-width="3"/>
        <line class="hand-h" x1="20" y1="20" x2="20" y2="11" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>
        <line class="hand-m" x1="20" y1="20" x2="20" y2="7" stroke="#C8431F" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="20" cy="20" r="2.4" fill="currentColor"/>
      </svg>
      <span class="hud-time-text" data-testid="hud-time"></span>
    </div>
    <div class="hud-progress">
      <span class="hud-count" data-testid="hud-count"></span>
      <ol class="dots" aria-hidden="true">${content.stops.map(() => '<li class="dot"></li>').join('')}</ol>
    </div>
    <div class="hud-meter" role="meter" aria-label="Felicidad" aria-valuemin="0" aria-valuemax="100">
      <span class="meter-label">Felicidad</span>
      <span class="meter-track"><span class="meter-fill"></span></span>
      <span class="meter-pct" data-testid="meter-pct"></span>
      <span class="meter-chip" aria-hidden="true"></span>
    </div>`;
  el.append(helpToggle(app));

  const timeText = el.querySelector<HTMLElement>('.hud-time-text')!;
  const handH = el.querySelector<SVGLineElement>('.hand-h')!;
  const handM = el.querySelector<SVGLineElement>('.hand-m')!;
  const count = el.querySelector<HTMLElement>('.hud-count')!;
  const dots = [...el.querySelectorAll<HTMLElement>('.dot')];
  const meter = el.querySelector<HTMLElement>('.hud-meter')!;
  const fill = el.querySelector<HTMLElement>('.meter-fill')!;
  const pct = el.querySelector<HTMLElement>('.meter-pct')!;
  const chip = el.querySelector<HTMLElement>('.meter-chip')!;

  // Track the total rotation so the hands always spin forward through the day.
  let minuteTurns = 0;

  function setMeter() {
    const v = state.happiness;
    fill.style.width = `${v}%`;
    fill.dataset.level = v >= 70 ? 'high' : v >= 50 ? 'mid' : 'low';
    pct.textContent = `${v}%`;
    meter.setAttribute('aria-valuenow', String(v));
    meter.setAttribute('aria-valuetext', `${v} por ciento`);
  }

  return {
    el,
    update(i: number) {
      const stop = content.stops[i];
      timeText.innerHTML = esc(stop.time);
      const mins = parseTime(stop.time);
      minuteTurns = Math.max(minuteTurns, mins);
      handH.style.transform = `rotate(${(minuteTurns / 720) * 360}deg)`;
      handM.style.transform = `rotate(${minuteTurns * 6}deg)`;
      count.textContent = `Pregunta ${i + 1} de ${total}`;
      dots.forEach((d, j) => {
        const a = state.answers[j];
        d.className = 'dot';
        if (a) d.classList.add(a.healthy ? 'is-good' : 'is-bad');
        else if (j === i) d.classList.add('is-current');
      });
      setMeter();
    },
    showDelta(delta: number) {
      setMeter();
      chip.textContent = delta > 0 ? `+${delta}` : `−${Math.abs(delta)}`;
      chip.className = `meter-chip ${delta > 0 ? 'up' : 'down'}`;
      void chip.offsetWidth; // restart animation
      chip.classList.add('show');
    },
  };
}
