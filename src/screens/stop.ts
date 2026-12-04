import { esc, h, reducedMotion, unitLabel, wait, type App } from '../app';
import { avatarSvg } from '../avatar/Avatar';
import type { Mood, Outfit } from '../content/types';
import { SCENES } from '../scenes';
import { answerCurrent, moodFor, outfitFor } from '../state';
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
  body.querySelector('.prompt-row')!.append(speakButton(() => content.stops[state.stopIndex].prompt.es));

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
    prompt.innerHTML = `<span class="es">${esc(stop.prompt.es)}</span><span class="en" lang="en">${esc(stop.prompt.en)}</span>`;
    choices = createChoices(stop, state.shuffledOrders[i], pick);
    choicesSlot.replaceChildren(choices.el);
    feedbackSlot.replaceChildren();
    panel.scrollTop = 0;
    bindHotspots(i);
    app.announce(`${stop.time}. Pregunta ${i + 1} de ${total}. ${stop.prompt.es}`);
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
    const answer = answerCurrent(state, content, displayPos);
    if (!answer || !choices) return;
    const stop = content.stops[i];
    const delta = answer.healthy ? content.meta.step : -content.meta.step;

    choices.reveal(answer.optionIndex);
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
    const fb = createFeedback(stop, answer.healthy, delta, isLast, next);
    feedbackSlot.replaceChildren(fb.el);
    const text = answer.healthy ? stop.feedback.healthy : stop.feedback.unhealthy;
    app.announce(`${answer.healthy ? 'Decisión saludable' : 'Decisión poco saludable'}. ${text.es} Felicidad ${state.happiness} por ciento.`);
    fb.next.focus({ preventScroll: true });
    fb.el.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  async function next() {
    if (transitioning) return;
    const i = state.stopIndex;
    if (i >= total - 1) {
      app.go('results');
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
    stopSpeaking();
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKey);
  };
}
