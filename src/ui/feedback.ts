import { ICONS, esc, h } from '../app';
import type { Stop } from '../content/types';

export function createFeedback(
  stop: Stop,
  healthy: boolean,
  delta: number,
  isLast: boolean,
  onNext: () => void,
  opts: { timeout?: boolean; lastLabel?: string } = {},
) {
  const fb = opts.timeout
    ? 'No respondiste a tiempo. Mira la mejor opción para la próxima vez.'
    : healthy
      ? stop.feedback.healthy
      : stop.feedback.unhealthy;
  const el = h('section', {
    class: `feedback ${healthy ? 'is-good' : 'is-bad'}`,
    'aria-label': 'Resultado',
    'data-testid': 'feedback',
  });
  el.innerHTML = `
    <div class="feedback-head">
      <span class="feedback-icon">${healthy ? ICONS.check : ICONS.x}</span>
      <span class="feedback-kicker">${opts.timeout ? '¡Se acabó el tiempo!' : healthy ? 'Decisión saludable' : 'Decisión poco saludable'}</span>
      <span class="feedback-delta">${delta > 0 ? '+' : '−'}${Math.abs(delta)} Felicidad</span>
    </div>
    <p class="es">${esc(fb)}</p>`;
  const next = h(
    'button',
    { type: 'button', class: 'btn btn-primary btn-next', 'data-testid': 'next' },
    `<span>${isLast ? (opts.lastLabel ?? 'Ver mi día') : 'Siguiente'}</span>${ICONS.arrow}`,
  );
  next.addEventListener('click', onNext, { once: true });
  el.append(next);
  return { el, next };
}
