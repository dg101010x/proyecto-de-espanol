import './styles/tokens.css';
import './styles/base.css';
import rawContent from './content/stops.json';
import type { App } from './app';
import { esc } from './app';
import type { Content } from './content/types';
import { validateContent } from './content/validate';
import { createState, type Screen } from './state';
import { mountStart } from './screens/start';
import { mountCapture, mountPermission } from './screens/capture';
import { mountConfirm } from './screens/confirm';
import { mountIntro } from './screens/intro';
import { mountStop } from './screens/stop';
import { mountResults } from './screens/results';

const root = document.getElementById('app')!;
const announcer = document.getElementById('announcer')!;

function boot() {
  const errors = validateContent(rawContent);
  if (errors.length) {
    root.innerHTML = `<section class="screen screen-error" role="alert">
      <div class="card card-narrow">
        <h1>El archivo de contenido tiene errores</h1>
        <p>Revisa <code>src/content/stops.json</code>:</p>
        <ul>${errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>
      </div></section>`;
    return;
  }

  const content = rawContent as Content;
  const mounts: Record<Screen, (app: App) => () => void> = {
    start: mountStart,
    permission: mountPermission,
    capture: mountCapture,
    confirm: mountConfirm,
    intro: mountIntro,
    stop: mountStop,
    results: mountResults,
  };

  let cleanup: () => void = () => {};

  const app: App = {
    content,
    state: createState(content),
    root,
    go(screen) {
      cleanup();
      app.state.screen = screen;
      root.replaceChildren();
      root.dataset.screen = screen;
      window.scrollTo(0, 0);
      cleanup = mounts[screen](app);
      // Move focus to the new screen's heading (unless the screen focused a control).
      if (!root.contains(document.activeElement) || document.activeElement === root) {
        root.querySelector<HTMLElement>('h1[tabindex], h2[tabindex]')?.focus({ preventScroll: true });
      }
    },
    announce(message) {
      announcer.textContent = '';
      requestAnimationFrame(() => (announcer.textContent = message));
    },
    setHelp(on) {
      app.state.helpOn = on;
      document.body.classList.toggle('help-on', on);
      document.querySelectorAll('.help-toggle').forEach((b) => b.setAttribute('aria-pressed', String(on)));
    },
  };

  // The photo only lives in memory: drop it when the tab goes away.
  window.addEventListener('pagehide', () => {
    if (app.state.faceUrl) URL.revokeObjectURL(app.state.faceUrl);
  });

  app.go('start');
}

boot();
