import { ICONS, type App } from '../app';

/**
 * "Ayuda en inglés" toggle. Off by default; the setting lives in GameState and
 * persists for the rest of the playthrough. English lines carry the .en class and
 * are shown by a single class on <body>.
 */
export function helpToggle(app: App): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'help-toggle';
  btn.innerHTML = `${ICONS.globe}<span>Ayuda en inglés</span>`;
  const sync = () => btn.setAttribute('aria-pressed', String(app.state.helpOn));
  sync();
  btn.addEventListener('click', () => {
    app.setHelp(!app.state.helpOn);
    sync();
  });
  return btn;
}
