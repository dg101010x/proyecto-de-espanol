import { ICONS, h, type App } from '../app';
import { resetDay } from '../state';

/** Wake-up intro: dark room, the day ahead in one line, then the eyes open on Stop 1. */
export function mountIntro(app: App): () => void {
  resetDay(app.state, app.content);
  const n = app.content.stops.length;
  const el = h('section', { class: 'screen screen-intro', 'aria-labelledby': 'intro-title' });
  el.innerHTML = `
    <div class="intro-inner">
      <p class="intro-time">7:00 a. m.</p>
      <h2 id="intro-title" tabindex="-1">Es un nuevo día.</h2>
      <p class="lede">Vas a tomar ${n} decisiones, desde la mañana hasta la noche. Las decisiones saludables suben tu <strong>Felicidad</strong>. Empiezas con ${app.content.meta.startHappiness}%.</p>
      <p class="intro-keys">Para responder: haz clic, toca la opción o usa las teclas <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>.</p>
      <div class="intro-actions"></div>
    </div>`;
  const open = h(
    'button',
    { type: 'button', class: 'btn btn-primary btn-xl', 'data-testid': 'open-eyes' },
    `<span>Abrir los ojos</span>${ICONS.arrow}`,
  );
  open.addEventListener('click', () => app.go('stop'));
  el.querySelector('.intro-actions')!.append(open);
  app.root.append(el);
  open.focus({ preventScroll: true });
  return () => {};
}
