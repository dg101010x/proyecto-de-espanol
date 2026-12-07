import { ICONS, esc, h, type App } from '../app';
import { errorText, getBackend } from '../live/backend';
import { attachLive } from '../live/player';
import { PlayerSession } from '../live/session';

export const fmtCode = (c: string) => `${c.slice(0, 3)} ${c.slice(3)}`;

/** Student: type the 6-digit code and a nickname, then take the selfie as usual. */
export function mountJoin(app: App): () => void {
  const preset = (new URLSearchParams(location.search).get('codigo') ?? '').replace(/\D/g, '').slice(0, 6);
  const el = h('section', { class: 'screen screen-join', 'aria-labelledby': 'join-title' });
  el.innerHTML = `
    <form class="card card-narrow join-card" novalidate>
      <p class="eyebrow">Modo en vivo</p>
      <h2 id="join-title" tabindex="-1">Unirse a un juego</h2>
      <p class="lede">Escribe el código que ves en la pantalla del profesor.</p>
      <label class="field">
        <span class="field-label">Código del juego</span>
        <input class="field-input code-input" name="code" inputmode="numeric" autocomplete="off"
          pattern="[0-9]{6}" maxlength="7" placeholder="123 456" required data-testid="join-code" value="${esc(preset ? fmtCode(preset) : '')}">
      </label>
      <label class="field">
        <span class="field-label">Tu nombre</span>
        <input class="field-input" name="nick" maxlength="16" autocomplete="off" placeholder="Ej.: Ana R." required data-testid="join-nick">
        <span class="field-hint">Todos lo verán en la pantalla. Usa tu nombre de la clase.</span>
      </label>
      <p class="form-error" role="alert" hidden data-testid="join-error"></p>
      <div class="join-actions">
        <button type="submit" class="btn btn-primary btn-xl" data-testid="join-go"><span>Entrar</span>${ICONS.arrow}</button>
        <button type="button" class="btn btn-ghost" data-testid="join-back">Volver</button>
      </div>
      <p class="privacy">${ICONS.lock}<span>Se envían tu nombre, tus puntos y, si quieres, una foto pequeña de tu cara para el podio. Todo se borra en 24 horas.</span></p>
    </form>`;

  const form = el.querySelector('form')!;
  const code = form.querySelector<HTMLInputElement>('[name=code]')!;
  const nick = form.querySelector<HTMLInputElement>('[name=nick]')!;
  const err = form.querySelector<HTMLElement>('.form-error')!;
  const go = form.querySelector<HTMLButtonElement>('[data-testid=join-go]')!;

  code.addEventListener('input', () => {
    const d = code.value.replace(/\D/g, '').slice(0, 6);
    code.value = d.length > 3 ? fmtCode(d) : d;
    if (d.length === 6 && !nick.value) nick.focus();
  });

  const showError = (msg: string, field?: HTMLInputElement) => {
    err.textContent = msg;
    err.hidden = false;
    field?.focus();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const c = code.value.replace(/\D/g, '');
    if (c.length !== 6) return showError('El código tiene 6 números.', code);
    if (!nick.value.trim()) return showError('Escribe tu nombre.', nick);
    err.hidden = true;
    go.disabled = true;
    try {
      const backend = await getBackend();
      const me = await backend.joinGame(c, nick.value, app.content.stops.length);
      const session = new PlayerSession(backend, c, me.id, me.token, me.nickname);
      await session.start();
      attachLive(app, session);
      app.go('permission');
    } catch (ex) {
      go.disabled = false;
      showError(errorText(ex), /nombre/.test(errorText(ex)) ? nick : code);
    }
  });
  el.querySelector('[data-testid=join-back]')!.addEventListener('click', () => app.go('start'));

  app.root.append(el);
  (preset.length === 6 ? nick : code).focus({ preventScroll: true });
  return () => {};
}
