import { ICONS, h, type App } from '../app';
import { avatarSvg } from '../avatar/Avatar';

export function mountConfirm(app: App): () => void {
  const hasPhoto = !!app.state.faceUrl;
  const live = !!app.state.live;
  const el = h('section', { class: 'screen screen-confirm', 'aria-labelledby': 'confirm-title' });
  el.innerHTML = `
    <div class="confirm-stage">
      <div class="confirm-avatar" data-testid="confirm-avatar">
        ${avatarSvg({ faceUrl: app.state.faceUrl, outfit: 'pajamas', mood: 'happy', label: 'Tu personaje con tu cara' })}
      </div>
    </div>
    <div class="confirm-copy">
      <p class="eyebrow">${hasPhoto ? 'Tu personaje' : 'Tu personaje sin foto'}</p>
      <h2 id="confirm-title" tabindex="-1">${hasPhoto ? '¿Te gusta tu foto?' : '¡Listo para jugar!'}</h2>
      <p class="lede">${
        hasPhoto
          ? 'Así vas a verte hoy. Si no te gusta, repite la foto.'
          : 'Vas a jugar con la cara de sol. Si quieres, puedes tomar una foto.'
      }</p>
      <div class="confirm-actions"></div>
    </div>`;

  const go = h(
    'button',
    { type: 'button', class: 'btn btn-primary btn-xl', 'data-testid': 'confirm-go' },
    `<span>${live ? '¡Listo! Ir a la sala' : '¡Listo! Empezar mi día'}</span>${ICONS.arrow}`,
  );
  const retake = h(
    'button',
    { type: 'button', class: 'btn btn-secondary', 'data-testid': 'retake' },
    `${ICONS.retry}<span>${hasPhoto ? 'Repetir foto' : 'Tomar una foto'}</span>`,
  );
  go.addEventListener('click', () => app.go(live ? 'lobby' : 'intro'));
  retake.addEventListener('click', () => app.go('capture'));
  el.querySelector('.confirm-actions')!.append(go, retake);
  app.root.append(el);
  go.focus({ preventScroll: true });
  return () => {};
}
