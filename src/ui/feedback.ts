import { ICONS, esc, h } from '../app';
import type { Stop } from '../content/types';

export function createFeedback(stop: Stop, healthy: boolean, delta: number, isLast: boolean, onNext: () => void) {
  const fb = healthy ? stop.feedback.healthy : stop.feedback.unhealthy;
  const el = h('section', {
    class: `feedback ${healthy ? 'is-good' : 'is-bad'}`,
    'aria-label': 'Resultado',
    'data-testid': 'feedback',
  });
  el.innerHTML = `
    <div class="feedback-head">
      <span class="feedback-icon">${healthy ? ICONS.check : ICONS.x}</span>
      <span class="feedback-kicker">${healthy ? 'Decisión saludable' : 'Decisión poco saludable'}</span>
      <span class="feedback-delta">${delta > 0 ? '+' : '−'}${Math.abs(delta)} Felicidad</span>
    </div>
    <p class="es">${esc(fb.es)}</p>
    <p class="en" lang="en">${esc(fb.en)}</p>`;
  const next = h(
    'button',
    { type: 'button', class: 'btn btn-primary btn-next', 'data-testid': 'next' },
    `<span>${isLast ? 'Ver mi día' : 'Siguiente'}</span>${ICONS.arrow}`,
  );
  next.addEventListener('click', onNext, { once: true });
  el.append(next);
  return { el, next };
}
