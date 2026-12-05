import { ICONS, h, type App } from '../app';
import { leaveLive } from '../live/player';
import { avatarSvg } from '../avatar/Avatar';
import { dayArc } from '../ui/dayArc';

export function mountStart(app: App): () => void {
  if (app.state.live) leaveLive(app);
  const count = app.content.stops.length;
  const el = h('section', { class: 'screen screen-start', 'aria-labelledby': 'start-title' });
  el.innerHTML = `
    <div class="start-copy">
      <p class="eyebrow">Español III · Unidades 1, 2 y 3</p>
      <h1 id="start-title" class="title" tabindex="-1">
        <span class="title-word w1">Un</span>
        <span class="title-word w2">Día</span>
        <span class="title-word w3">Feliz</span>
      </h1>
      <p class="tagline">Tu cara. Tu día. Tus decisiones.</p>
      <p class="lede">Vas a vivir un día de escuela con tus propios ojos. En ${count} momentos del día, elige qué haces. Las decisiones saludables suben tu felicidad.</p>
      <div class="start-actions"></div>
      <div class="start-live">
        <span class="start-live-label">Modo en vivo</span>
      </div>
      <p class="privacy">${ICONS.lock}<span>Tu foto se queda en tu Chromebook. No se envía a ningún lado.</span></p>
    </div>
    <figure class="start-hero" aria-hidden="true">
      ${dayArc(count, [], true)}
      <div class="start-avatar">${avatarSvg({ faceUrl: null, placeholder: true, outfit: 'casual', mood: 'happy' })}</div>
    </figure>`;

  const start = h(
    'button',
    { type: 'button', class: 'btn btn-primary btn-xl', 'data-testid': 'start' },
    `<span>Empezar el juego</span>${ICONS.arrow}`,
  );
  start.addEventListener('click', () => app.go('permission'));
  el.querySelector('.start-actions')!.append(start);

  const join = h(
    'button',
    { type: 'button', class: 'btn btn-secondary', 'data-testid': 'join' },
    `<span>Unirse con código</span>`,
  );
  join.addEventListener('click', () => app.go('join'));
  const host = h(
    'button',
    { type: 'button', class: 'btn btn-ghost', 'data-testid': 'host' },
    'Crear juego en vivo (profesor)',
  );
  host.addEventListener('click', () => app.go('host'));
  el.querySelector('.start-live')!.append(join, host);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && document.activeElement === app.root) {
      e.preventDefault();
      start.click();
    }
  };
  document.addEventListener('keydown', onKey);
  app.root.append(el);
  start.focus({ preventScroll: true });
  return () => document.removeEventListener('keydown', onKey);
}
