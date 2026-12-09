import { ICONS, h, type App } from '../app';
import { errorText, getBackend } from '../live/backend';

/** The teacher password for this tab, kept only in memory (a reload asks again). */
let teacherPassword: string | null = null;
export const getTeacherPassword = () => teacherPassword;
export const forgetTeacherPassword = () => {
  teacherPassword = null;
};

/** /profesor: the teacher signs in before hosting a live game. */
export function mountTeacher(app: App): () => void {
  const el = h('section', { class: 'screen screen-join screen-teacher', 'aria-labelledby': 'teacher-title' });
  el.innerHTML = `
    <form class="card card-narrow join-card teacher-login" novalidate>
      <p class="eyebrow">Modo en vivo · Profesor</p>
      <h2 id="teacher-title" tabindex="-1">Entrada del profesor</h2>
      <p class="lede">Escribe la contraseña del profesor para crear un juego en vivo.</p>
      <label class="field">
        <span class="field-label">Contraseña</span>
        <input class="field-input" type="password" name="pw" autocomplete="current-password" required data-testid="teacher-pw">
      </label>
      <p class="form-error" role="alert" hidden data-testid="teacher-error"></p>
      <div class="join-actions">
        <button type="submit" class="btn btn-primary btn-xl" data-testid="teacher-go"><span>Entrar</span>${ICONS.arrow}</button>
        <a class="btn btn-ghost" href="/" data-testid="teacher-back">Volver</a>
      </div>
    </form>
    <details class="card card-narrow teacher-change">
      <summary data-testid="teacher-change">Cambiar contraseña</summary>
      <form class="teacher-change-form" novalidate>
        <label class="field">
          <span class="field-label">Contraseña actual</span>
          <input class="field-input" type="password" name="old" autocomplete="current-password" data-testid="pw-old">
        </label>
        <label class="field">
          <span class="field-label">Contraseña nueva</span>
          <input class="field-input" type="password" name="new" autocomplete="new-password" minlength="6" data-testid="pw-new">
          <span class="field-hint">Al menos 6 caracteres.</span>
        </label>
        <label class="field">
          <span class="field-label">Repite la contraseña nueva</span>
          <input class="field-input" type="password" name="again" autocomplete="new-password" data-testid="pw-again">
        </label>
        <p class="form-error" role="alert" hidden data-testid="pw-msg"></p>
        <button type="submit" class="btn btn-secondary" data-testid="pw-save">Guardar contraseña</button>
      </form>
    </details>`;

  const [login, change] = el.querySelectorAll('form');
  const pw = login.querySelector<HTMLInputElement>('[name=pw]')!;
  const err = login.querySelector<HTMLElement>('.form-error')!;
  const go = login.querySelector<HTMLButtonElement>('[data-testid=teacher-go]')!;

  login.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.hidden = true;
    if (!pw.value) {
      err.textContent = 'Escribe la contraseña.';
      err.hidden = false;
      return pw.focus();
    }
    go.disabled = true;
    try {
      const ok = await (await getBackend()).checkTeacher(pw.value);
      if (!ok) throw new Error('bad_password');
      teacherPassword = pw.value;
      app.go('host');
    } catch (ex) {
      go.disabled = false;
      err.textContent = errorText(ex);
      err.hidden = false;
      pw.select();
    }
  });

  const msg = change.querySelector<HTMLElement>('.form-error')!;
  const save = change.querySelector<HTMLButtonElement>('[data-testid=pw-save]')!;
  change.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = (n: string) => change.querySelector<HTMLInputElement>(`[name=${n}]`)!;
    const show = (text: string, ok = false) => {
      msg.textContent = text;
      msg.classList.toggle('is-ok', ok);
      msg.hidden = false;
    };
    if (f('new').value.length < 6) return show(errorText(new Error('weak_password')));
    if (f('new').value !== f('again').value) return show('Las contraseñas nuevas no son iguales.');
    save.disabled = true;
    try {
      await (await getBackend()).setTeacherPassword(f('old').value, f('new').value);
      change.reset();
      show('¡Listo! Usa la contraseña nueva para entrar.', true);
    } catch (ex) {
      show(errorText(ex));
    } finally {
      save.disabled = false;
    }
  });

  app.root.append(el);
  pw.focus({ preventScroll: true });
  return () => {};
}
