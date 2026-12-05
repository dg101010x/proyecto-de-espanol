import { h } from '../app';

export interface Timer {
  el: HTMLElement;
  /** Starts a countdown; `onExpire` fires once when it reaches 0. */
  start(limitMs: number, onExpire: () => void): void;
  /** Stops the countdown and returns the elapsed milliseconds. */
  stop(): number;
  elapsed(): number;
}

const R = 17;
const C = 2 * Math.PI * R;

/** The 20-second ring in the HUD (live mode). */
export function createTimer(): Timer {
  const el = h('div', { class: 'qtimer', role: 'timer', 'aria-label': 'Tiempo', 'data-testid': 'qtimer' });
  el.innerHTML = `
    <svg viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="${R}" fill="#FFFAF0" stroke="#F6E6C2" stroke-width="5"/>
      <circle class="qtimer-arc" cx="22" cy="22" r="${R}" fill="none" stroke-width="5" stroke-linecap="round"
        stroke-dasharray="${C}" stroke-dashoffset="0" transform="rotate(-90 22 22)"/>
    </svg>
    <span class="qtimer-num" data-testid="qtimer-num">20</span>`;
  const arc = el.querySelector<SVGCircleElement>('.qtimer-arc')!;
  const num = el.querySelector<HTMLElement>('.qtimer-num')!;

  let t0 = 0;
  let limit = 20000;
  let iv = 0;
  let running = false;
  let lastSec = -1;

  function tick(onExpire: () => void) {
    const left = Math.max(0, limit - (Date.now() - t0));
    const sec = Math.ceil(left / 1000);
    arc.style.strokeDashoffset = String(C * (1 - left / limit));
    if (sec !== lastSec) {
      lastSec = sec;
      num.textContent = String(sec);
      el.classList.toggle('is-low', sec <= 5);
      if (sec === 10 || sec === 5) el.setAttribute('aria-label', `Quedan ${sec} segundos`);
    }
    if (left <= 0 && running) {
      running = false;
      clearInterval(iv);
      onExpire();
    }
  }

  return {
    el,
    start(ms, onExpire) {
      clearInterval(iv);
      limit = ms;
      t0 = Date.now();
      running = true;
      lastSec = -1;
      el.classList.toggle('is-fast', ms < 20000);
      el.classList.remove('is-stopped');
      tick(onExpire);
      iv = window.setInterval(() => tick(onExpire), 100);
    },
    stop() {
      clearInterval(iv);
      running = false;
      el.classList.add('is-stopped');
      return Math.min(limit, Date.now() - t0);
    },
    elapsed: () => Math.min(limit, Date.now() - t0),
  };
}
