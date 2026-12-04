import { ICONS, h, wait, type App } from '../app';
import {
  CameraError,
  canvasToUrl,
  captureCircle,
  openCamera,
  sampleSkin,
  stopStream,
  type CameraFailure,
} from '../camera/capture';
import { applySkin, faceFromFile } from '../camera/fallback';
import { setFace } from '../state';

/** "Subir una foto" and "Jugar sin foto": the paths that keep the game from dead-ending. */
function fallbackActions(app: App, onError: (msg: string) => void): HTMLElement {
  const wrap = h('div', { class: 'fallback-actions' });
  const input = h('input', {
    type: 'file',
    accept: 'image/*',
    class: 'sr-only',
    id: 'face-upload',
    'data-testid': 'upload-input',
    tabindex: '-1',
  });
  const upload = h(
    'button',
    { type: 'button', class: 'btn btn-secondary', 'data-testid': 'upload' },
    `${ICONS.upload}<span>Subir una foto</span>`,
  );
  const noPhoto = h(
    'button',
    { type: 'button', class: 'btn btn-secondary', 'data-testid': 'no-photo' },
    `${ICONS.sun}<span>Jugar sin foto</span>`,
  );
  upload.addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      const face = await faceFromFile(file);
      setFace(app.state, face.url);
      applySkin(face.skin);
      app.go('confirm');
    } catch {
      onError('No pudimos abrir esa imagen. Prueba con otra foto (JPG o PNG) o juega sin foto.');
    }
  });
  noPhoto.addEventListener('click', () => {
    setFace(app.state, null);
    applySkin(null);
    app.go('confirm');
  });
  wrap.append(upload, noPhoto, input);
  return wrap;
}

export function mountPermission(app: App): () => void {
  const el = h('section', { class: 'screen screen-permission', 'aria-labelledby': 'perm-title' });
  el.innerHTML = `
    <div class="card card-narrow">
      <div class="perm-icon" aria-hidden="true">${ICONS.camera}</div>
      <h2 id="perm-title" tabindex="-1">Primero, tu foto</h2>
      <p class="lede">Vamos a poner tu cara en tu personaje. Chrome te va a preguntar si puede usar la cámara: elige <strong>Permitir</strong>.</p>
      <ul class="perm-list">
        <li>${ICONS.check}<span>Solo tu cara, nada más.</span></li>
        <li>${ICONS.lock}<span>La foto no se guarda ni se envía. Desaparece al cerrar la pestaña.</span></li>
        <li>${ICONS.retry}<span>Si no te gusta, puedes repetirla.</span></li>
      </ul>
      <div class="perm-primary"></div>
      <p class="perm-alt-label">¿Sin cámara?</p>
      <p class="form-error" role="alert" hidden></p>
    </div>`;
  const err = el.querySelector<HTMLElement>('.form-error')!;
  const useCam = h(
    'button',
    { type: 'button', class: 'btn btn-primary btn-xl', 'data-testid': 'use-camera' },
    `${ICONS.camera}<span>Usar la cámara</span>`,
  );
  useCam.addEventListener('click', () => app.go('capture'));
  el.querySelector('.perm-primary')!.append(useCam);
  el.querySelector('.perm-alt-label')!.after(
    fallbackActions(app, (m) => {
      err.textContent = m;
      err.hidden = false;
    }),
  );
  app.root.append(el);
  useCam.focus({ preventScroll: true });
  return () => {};
}

const FAILURE_COPY: Record<CameraFailure, { title: string; body: string; retry: boolean }> = {
  denied: {
    title: 'La cámara está bloqueada',
    body: 'No pasa nada. Puedes subir una foto o jugar sin foto. (Para usar la cámara, haz clic en el ícono de la cámara en la barra de direcciones y elige Permitir.)',
    retry: true,
  },
  missing: {
    title: 'No encontramos una cámara',
    body: 'Este Chromebook no tiene cámara disponible. Puedes subir una foto o jugar sin foto.',
    retry: true,
  },
  busy: {
    title: 'Otra app está usando la cámara',
    body: 'Cierra la otra app o pestaña e intenta otra vez, o sigue sin cámara.',
    retry: true,
  },
  blocked: {
    title: 'La escuela bloquea la cámara aquí',
    body: 'Este sitio no puede usar la cámara en este Chromebook. Puedes subir una foto o jugar sin foto.',
    retry: false,
  },
  unsupported: {
    title: 'Este navegador no permite la cámara',
    body: 'Abre el juego en Chrome para usar la cámara, o sigue con una foto o sin foto.',
    retry: false,
  },
};

export function mountCapture(app: App): () => void {
  let stream: MediaStream | null = null;
  let alive = true;
  let busy = false;

  const el = h('section', { class: 'screen screen-capture', 'aria-labelledby': 'cap-title' });
  el.innerHTML = `
    <div class="capture-layout">
      <div class="capture-head">
        <h2 id="cap-title" tabindex="-1">Pon tu cara en el óvalo</h2>
        <p class="tips"><span>Busca buena luz</span><span>Mira a la cámara</span><span>Solo tu cara</span></p>
      </div>
      <div class="viewfinder" data-state="loading">
        <video class="vf-video" playsinline muted autoplay aria-label="Vista de la cámara"></video>
        <svg class="vf-mask" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs><mask id="vf-hole"><rect width="100" height="100" fill="#fff"/><ellipse cx="50" cy="48" rx="20" ry="35" fill="#000"/></mask></defs>
          <rect width="100" height="100" fill="rgba(31,42,68,.62)" mask="url(#vf-hole)"/>
        </svg>
        <div class="vf-oval" aria-hidden="true"></div>
        <div class="vf-status" aria-live="polite">Abriendo la cámara…</div>
        <div class="vf-count" aria-live="assertive"></div>
        <div class="vf-flash" aria-hidden="true"></div>
      </div>
      <div class="capture-actions"></div>
      <div class="capture-fail" hidden>
        <div class="card card-narrow fail-card" role="alert">
          <h3 class="fail-title"></h3>
          <p class="fail-body"></p>
          <div class="fail-actions"></div>
          <p class="form-error" hidden></p>
        </div>
      </div>
      <details class="capture-help">
        <summary>¿Problemas con la cámara?</summary>
        <div class="capture-help-body"></div>
      </details>
    </div>`;

  const vf = el.querySelector<HTMLElement>('.viewfinder')!;
  const video = el.querySelector<HTMLVideoElement>('.vf-video')!;
  const oval = el.querySelector<HTMLElement>('.vf-oval')!;
  const status = el.querySelector<HTMLElement>('.vf-status')!;
  const countEl = el.querySelector<HTMLElement>('.vf-count')!;
  const fail = el.querySelector<HTMLElement>('.capture-fail')!;
  const failErr = fail.querySelector<HTMLElement>('.form-error')!;
  const showFailErr = (m: string) => {
    failErr.textContent = m;
    failErr.hidden = false;
  };

  const shoot = h(
    'button',
    { type: 'button', class: 'btn btn-primary btn-xl', 'data-testid': 'shoot', disabled: true },
    `${ICONS.camera}<span>Tomar foto</span>`,
  );
  el.querySelector('.capture-actions')!.append(shoot);
  el.querySelector('.capture-help-body')!.append(fallbackActions(app, showFailErr));

  function showFailure(kind: CameraFailure) {
    const copy = FAILURE_COPY[kind];
    vf.dataset.state = 'failed';
    shoot.hidden = true;
    el.querySelector<HTMLElement>('.capture-help')!.hidden = true;
    fail.hidden = false;
    fail.dataset.kind = kind;
    fail.querySelector('.fail-title')!.textContent = copy.title;
    fail.querySelector('.fail-body')!.textContent = copy.body;
    const actions = fail.querySelector<HTMLElement>('.fail-actions')!;
    actions.replaceChildren(fallbackActions(app, showFailErr));
    if (copy.retry) {
      const retry = h(
        'button',
        { type: 'button', class: 'btn btn-ghost', 'data-testid': 'retry-camera' },
        `${ICONS.retry}<span>Intentar otra vez</span>`,
      );
      retry.addEventListener('click', () => {
        fail.hidden = true;
        shoot.hidden = false;
        el.querySelector<HTMLElement>('.capture-help')!.hidden = false;
        start();
      });
      actions.append(retry);
    }
    actions.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
    app.announce(copy.title);
  }

  async function start() {
    vf.dataset.state = 'loading';
    status.textContent = 'Abriendo la cámara…';
    try {
      stream = await openCamera();
      if (!alive) return stopStream(stream);
      video.srcObject = stream;
      await video.play().catch(() => undefined);
      if (!video.videoWidth) await new Promise((r) => video.addEventListener('loadedmetadata', r, { once: true }));
      vf.dataset.state = 'live';
      status.textContent = '';
      shoot.disabled = false;
      shoot.focus({ preventScroll: true });
    } catch (e) {
      if (!alive) return;
      showFailure(e instanceof CameraError ? e.kind : 'blocked');
    }
  }

  shoot.addEventListener('click', async () => {
    if (busy || !stream) return;
    busy = true;
    shoot.disabled = true;
    for (const n of ['3', '2', '1']) {
      if (!alive) return;
      countEl.textContent = n;
      countEl.classList.remove('tick');
      void countEl.offsetWidth;
      countEl.classList.add('tick');
      await wait(800);
    }
    if (!alive) return;
    countEl.textContent = '';
    vf.classList.add('flash');
    const canvas = captureCircle(video, oval);
    stopStream(stream); // camera light goes off immediately after the capture
    stream = null;
    video.srcObject = null;
    const url = await canvasToUrl(canvas);
    if (!alive) return URL.revokeObjectURL(url);
    setFace(app.state, url);
    applySkin(sampleSkin(canvas));
    app.go('confirm');
  });

  app.root.append(el);
  start();

  return () => {
    alive = false;
    stopStream(stream);
    stream = null;
  };
}
