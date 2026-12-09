// Live-mode sound effects, synthesized with Web Audio (no audio files to load).
// Muting lasts for this tab only; nothing is stored.
import { reducedMotion } from '../app';

let ctx: AudioContext | null = null;
let muted = false;
const listeners = new Set<() => void>();

/** Browsers only allow audio after a user gesture: create the context on the first click/key. */
function unlock() {
  if (!ctx) {
    try {
      ctx = new AudioContext();
    } catch {
      ctx = null;
    }
  }
  void ctx?.resume();
}
['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, unlock, { capture: true, passive: true }));

const ready = () => (!muted && ctx && ctx.state === 'running' ? ctx : null);

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'triangle', vol = 0.12, slideTo?: number) {
  const a = ready();
  if (!a) return;
  const t = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(start: number, dur: number, vol = 0.1, band = 900) {
  const a = ready();
  if (!a) return;
  const t = a.currentTime + start;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = band;
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
}

export const sfx = {
  /** Snare roll that speeds up, for `ms` milliseconds. */
  drumroll(ms: number) {
    const total = ms / 1000;
    let t = 0;
    let gap = 0.09;
    while (t < total) {
      noise(t, 0.06, 0.05 + (t / total) * 0.07, 1800);
      t += gap;
      gap = Math.max(0.035, gap * 0.94);
    }
    noise(total, 0.25, 0.16, 400); // the final hit
  },
  whoosh() {
    noise(0, 0.35, 0.08, 1200);
    tone(300, 0, 0.3, 'sine', 0.04, 900);
  },
  fanfare() {
    [523, 659, 784].forEach((f, i) => tone(f, i * 0.12, 0.18, 'square', 0.06));
    tone(1047, 0.38, 0.6, 'square', 0.07);
    tone(784, 0.38, 0.6, 'triangle', 0.06);
  },
  buzz() {
    tone(110, 0, 0.35, 'sawtooth', 0.09, 70);
    tone(146, 0.05, 0.3, 'square', 0.05, 90);
    noise(0, 0.3, 0.06, 300);
  },
  pop() {
    tone(660, 0, 0.12, 'sine', 0.08, 990);
  },
};

export const isMuted = () => muted;
export function setMuted(m: boolean) {
  muted = m;
  listeners.forEach((l) => l());
}

/** A round 🔊/🔇 button fixed in a corner. Call the returned function to remove it. */
export function mountMuteButton(): () => void {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sfx-toggle';
  b.dataset.testid = 'mute';
  const sync = () => {
    b.setAttribute('aria-pressed', String(muted));
    b.setAttribute('aria-label', muted ? 'Activar sonido' : 'Silenciar');
    b.innerHTML = muted
      ? `<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`
      : `<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  };
  b.addEventListener('click', () => setMuted(!muted));
  listeners.add(sync);
  sync();
  document.body.append(b);
  return () => {
    listeners.delete(sync);
    b.remove();
  };
}

/** A suspense pause, skipped entirely when the player prefers reduced motion. */
export const dramaMs = (ms: number) => (reducedMotion() ? 0 : ms);
