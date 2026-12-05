import { esc, h, reducedMotion, unitLabel, wait, type App } from '../app';
import { avatarSvg } from '../avatar/Avatar';
import type { Mood, Outfit } from '../content/types';
import { SCENES } from '../scenes';
import { answerCurrent, answerTimeout, moodFor, outfitFor, type Answer } from '../state';
import { errorCode, errorText, type Effects } from '../live/backend';
import { openChestDialog } from '../ui/chest';
import { createTimer } from '../ui/timer';
import { pts } from './live';
import { createChoices, type Choices } from '../ui/choices';
import { createFeedback } from '../ui/feedback';
import { createHud } from '../ui/hud';
import { speakButton, stopSpeaking } from '../ui/speak';

const SLEEVES: Record<Outfit, string> = {
  pajamas: '#9FD3E8',
  casual: '#C8431F',
  school: '#FFC83D',
  sport: '#17794A',
};

const KEYS: Record<string, number> = { '1': 0, '2': 1, '3': 2, a: 0, b: 1, c: 2 };

export function mountStop(app: App): () => void {
  const { content, state } = app;
  const total = content.stops.length;
  let alive = true;
  let transitioning = false;
  let choices: Choices | null = null;

  const el = h('section', { class: 'screen screen-stop' });
  const hud = createHud(app);
  el.append(hud.el);

  // Modo en vivo: 20 s per question, points, chests and sabotages.
  const live = state.live;
  const timer = live ? createTimer() : null;
  const pointsEl = h('div', { class: 'hud-points', 'aria-label': 'Puntos' });
  let offLive: () => void = () => {};
  let limitMs = 20000;
  if (live && timer) {
    el.classList.add('is-live');
    pointsEl.innerHTML = `<span class="hud-points-num" data-testid="hud-points">0</span><span class="hud-points-label">puntos</span>`;
    hud.el.querySelector('.hud-time')!.after(timer.el);
    hud.el.querySelector('.hud-meter')!.before(pointsEl);
    const num = pointsEl.querySelector<HTMLElement>('.hud-points-num')!;
    const sync = () => (num.textContent = pts(live.me()?.score ?? 0));
    offLive = live.onChange(sync);
    sync();
  }
  const due = (fx: Effects | undefined, k: keyof Effects, i: number) => fx?.[k] !== undefined && fx[k]! <= i;

  const body = h('div', { class: 'stop-body' });
  body.innerHTML = `
    <div class="stage" data-testid="stage">
      <div class="scene-wrap"></div>
      <div class="light" aria-hidden="true"></div>
      <aside class="yo-card" aria-label="Yo">
        <span class="yo-label" aria-hidden="true">Yo</span>
        <div class="yo-avatar"></div>
      </aside>
      <div class="wipe" aria-hidden="true"></div>
      <div class="eyelids" aria-hidden="true"><i></i><i></i></div>
    </div>
    <section class="panel" aria-labelledby="prompt">
      <p class="panel-eyebrow"></p>
      <div class="prompt-row"><h2 id="prompt" class="prompt" tabindex="-1"></h2></div>
      <div class="choices-slot"></div>
      <div class="feedback-slot"></div>
    </section>`;
  el.append(body);

  const stage = body.querySelector<HTMLElement>('.stage')!;
  const sceneWrap = body.querySelector<HTMLElement>('.scene-wrap')!;
  const light = body.querySelector<HTMLElement>('.light')!;
  const yo = body.querySelector<HTMLElement>('.yo-avatar')!;
  const yoCard = body.querySelector<HTMLElement>('.yo-card')!;
  const eyebrow = body.querySelector<HTMLElement>('.panel-eyebrow')!;
  const prompt = body.querySelector<HTMLElement>('.prompt')!;
  const choicesSlot = body.querySelector<HTMLElement>('.choices-slot')!;
  const feedbackSlot = body.querySelector<HTMLElement>('.feedback-slot')!;
  const panel = body.querySelector<HTMLElement>('.panel')!;
  body.querySelector('.prompt-row')!.append(speakButton(() => content.stops[state.stopIndex].prompt));

  function avatar(outfit: Outfit, mood: Mood, label?: string) {
    return avatarSvg({ faceUrl: state.faceUrl, outfit, mood, label });
  }

  function setYo(outfit: Outfit, mood: Mood) {
    const moodText = mood === 'happy' ? 'feliz' : mood === 'sad' ? 'triste' : 'tranquilo';
    yo.innerHTML = avatar(outfit, mood, `Tu personaje está ${moodText}`);
    yoCard.dataset.mood = mood;
    yoCard.classList.remove('react');
    void yoCard.offsetWidth;
    if (mood !== 'neutral') yoCard.classList.add('react');
  }

  function render(i: number) {
    stopSpeaking();
    const stop = content.stops[i];
    const outfit = stop.outfit;
    stage.dataset.scene = stop.scene;
    light.dataset.lighting = stop.lighting;
    el.style.setProperty('--sleeve', SLEEVES[outfit]);
    sceneWrap.innerHTML = SCENES[stop.scene]({ avatar: avatar(outfit, 'neutral') });
    setYo(outfit, 'neutral');
    hud.update(i);

    eyebrow.innerHTML = `<span class="unit-tag">${esc(unitLabel(stop.unit))}</span><span>${esc(stop.label)}</span>`;
    prompt.innerHTML = `<span class="es">${esc(stop.prompt)}</span>`;
    choices = createChoices(stop, state.shuffledOrders[i], pick);
    choicesSlot.replaceChildren(choices.el);
    feedbackSlot.replaceChildren();
    panel.scrollTop = 0;
    bindHotspots(i);
    app.announce(`${stop.time}. Pregunta ${i + 1} de ${total}. ${stop.prompt}`);
    if (live && timer) startLiveQuestion(i);
  }

  function startLiveQuestion(i: number) {
    const fx = live!.me()?.effects;
    limitMs = due(fx, 'fast', i) ? 10000 : 20000;
    const tags: string[] = [];
    if (limitMs < 20000) tags.push('<span class="fx-tag is-bad">Reloj rápido: 10 s</span>');
    if (due(fx, 'half', i)) tags.push('<span class="fx-tag is-bad">Comida chatarra: ½</span>');
    if (due(fx, 'double', i)) tags.push('<span class="fx-tag is-good">Puntos ×2</span>');
    if (tags.length) eyebrow.insertAdjacentHTML('beforeend', tags.join(''));
    if (due(fx, 'sleepy', i)) {
      stage.classList.add('sleepy');
      setTimeout(() => stage.classList.remove('sleepy'), 4000);
    }
    timer!.start(limitMs, () => timeUp(i));
  }

  /** The 20 s ran out: counts as not healthy, 0 points. */
  function timeUp(i: number) {
    if (!alive || state.stopIndex !== i || !choices) return;
    const answer = answerTimeout(state, content);
    if (!answer) return;
    choices.reveal(-1);
    afterAnswer(i, answer, limitMs, true);
  }

  /** P1-1: props in the scene double as answers. */
  function bindHotspots(i: number) {
    const order = state.shuffledOrders[i];
    sceneWrap.querySelectorAll<SVGGElement>('.hotspot').forEach((g) => {
      const orig = Number(g.dataset.choice);
      if (!order.includes(orig)) return;
      g.addEventListener('mouseenter', () => !state.answers[i] && choices?.highlight(orig));
      g.addEventListener('mouseleave', () => choices?.highlight(null));
      g.addEventListener('click', () => pick(order.indexOf(orig)));
    });
    choices?.buttons.forEach((b) => {
      const orig = b.dataset.original;
      const spots = sceneWrap.querySelectorAll(`.hotspot[data-choice="${orig}"]`);
      const on = () => !state.answers[i] && spots.forEach((s) => s.classList.add('is-hover'));
      const off = () => spots.forEach((s) => s.classList.remove('is-hover'));
      b.addEventListener('mouseenter', on);
      b.addEventListener('focus', on);
      b.addEventListener('mouseleave', off);
      b.addEventListener('blur', off);
    });
  }

  function pick(displayPos: number) {
    if (transitioning) return;
    const i = state.stopIndex;
    if (!choices || state.answers[i]) return;
    const elapsed = timer ? timer.stop() : 0;
    const answer = answerCurrent(state, content, displayPos);
    if (!answer) return;
    choices.reveal(answer.optionIndex);
    afterAnswer(i, answer, elapsed, false);
  }

  function afterAnswer(i: number, answer: Answer, elapsed: number, timedOut: boolean) {
    if (!choices) return;
    timer?.stop();
    const stop = content.stops[i];
    const delta = answer.healthy ? content.meta.step : -content.meta.step;

    choices.highlight(null);
    sceneWrap.classList.add('answered');
    sceneWrap.querySelectorAll('.hotspot').forEach((s) => s.classList.remove('is-hover'));
    hud.showDelta(delta);
    hud.update(i);

    const mood = moodFor(answer);
    const outfit = outfitFor(stop, answer);
    el.style.setProperty('--sleeve', SLEEVES[outfit]);
    setYo(outfit, mood);
    // The mirror reflects your reaction too.
    const reflection = sceneWrap.querySelector('svg.avatar');
    if (reflection) {
      const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      tmp.innerHTML = avatar(outfit, mood).replace('<svg ', '<svg x="485" y="112" width="230" height="345" ');
      reflection.replaceWith(tmp.firstElementChild!);
    }

    const isLast = i === total - 1;
    const fb = createFeedback(stop, answer.healthy, delta, isLast, next, {
      timeout: timedOut,
      lastLabel: live ? 'Terminar' : undefined,
    });
    feedbackSlot.replaceChildren(fb.el);
    if (live) void sendLive(i, answer.healthy, elapsed, fb.el, fb.next);
    const text = answer.healthy ? stop.feedback.healthy : stop.feedback.unhealthy;
    app.announce(
      `${timedOut ? 'Se acabó el tiempo' : answer.healthy ? 'Decisión saludable' : 'Decisión poco saludable'}. ${timedOut ? '' : text} Felicidad ${state.happiness} por ciento.`,
    );
    fb.next.focus({ preventScroll: true });
    fb.el.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  /** Sends the answer to the server, shows the points, then any chest. Siguiente waits for both. */
  async function sendLive(i: number, healthy: boolean, elapsed: number, fbEl: HTMLElement, nextBtn: HTMLButtonElement) {
    nextBtn.disabled = true;
    const line = h('p', { class: 'fb-points', 'data-testid': 'fb-points' }, 'Enviando…');
    fbEl.querySelector('.feedback-head')!.after(line);
    try {
      const r = await live!.submit(i, healthy, elapsed);
      if (!alive) return;
      const notes = [r.half ? '½ por comida chatarra' : '', r.double ? '×2' : ''].filter(Boolean).join(' · ');
      line.innerHTML = `<strong>+${pts(r.points)}</strong> puntos${notes ? ` <span class="fb-note">(${notes})</span>` : ''}`;
      line.classList.toggle('is-zero', r.points === 0);
      if (r.chest) await openChestDialog((c) => live!.openChest(c));
    } catch (e) {
      if (!alive) return;
      if (errorCode(e) === 'game_over') {
        app.go('podium');
        return;
      }
      line.textContent = errorText(e);
      line.classList.add('is-error');
    }
    nextBtn.disabled = false;
    nextBtn.focus({ preventScroll: true });
  }

  async function next() {
    if (transitioning) return;
    const i = state.stopIndex;
    if (i >= total - 1) {
      app.go(live ? (live.isOver() ? 'podium' : 'wait') : 'results');
      return;
    }
    transitioning = true;
    stage.classList.add('walk-out');
    el.classList.add('is-walking');
    await wait(420);
    if (!alive) return;
    state.stopIndex = i + 1;
    sceneWrap.classList.remove('answered');
    render(state.stopIndex);
    transitioning = false; // the new question can be answered while the wipe clears
    stage.classList.replace('walk-out', 'walk-in');
    await wait(460);
    if (!alive) return;
    stage.classList.remove('walk-in');
    el.classList.remove('is-walking');
    if (!state.answers[state.stopIndex]) prompt.focus({ preventScroll: true });
  }

  // Parallax: layers shift with the pointer, by depth.
  let raf = 0;
  const onMove = (e: PointerEvent) => {
    if (reducedMotion() || e.pointerType === 'touch') return;
    const r = stage.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      sceneWrap.querySelectorAll<SVGGElement>('.layer').forEach((g) => {
        const d = Number(g.dataset.depth);
        g.style.transform = `translate(${(-nx * d * 16).toFixed(1)}px, ${(-ny * d * 9).toFixed(1)}px)`;
      });
    });
  };
  stage.addEventListener('pointermove', onMove);

  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const pos = KEYS[e.key.toLowerCase()];
    if (pos === undefined || state.answers[state.stopIndex]) return;
    e.preventDefault();
    pick(pos);
  };
  document.addEventListener('keydown', onKey);

  app.root.append(el);
  render(state.stopIndex);

  // Wake-up: eyelids blink open on the very first stop.
  if (state.stopIndex === 0 && !reducedMotion()) {
    stage.classList.add('waking');
    setTimeout(() => stage.classList.remove('waking'), 2200);
  }
  prompt.focus({ preventScroll: true });

  return () => {
    alive = false;
    timer?.stop();
    offLive();
    stopSpeaking();
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKey);
  };
}
