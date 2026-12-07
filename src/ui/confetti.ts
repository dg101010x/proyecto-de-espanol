import { reducedMotion } from '../app';

const COLORS = ['#FFC83D', '#C8431F', '#17794A', '#9FD3E8', '#F28C28', '#FFFFFF'];

/** A burst of CSS confetti over the whole screen; it cleans itself up. */
export function confetti(count = 80, origin: 'top' | 'center' = 'top'): void {
  if (reducedMotion()) return;
  const layer = document.createElement('div');
  layer.className = `confetti confetti-${origin}`;
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    const dx = (Math.random() - 0.5) * (origin === 'center' ? 120 : 30);
    p.style.cssText = [
      `left:${origin === 'center' ? 50 : Math.random() * 100}%`,
      `background:${COLORS[i % COLORS.length]}`,
      `--dx:${dx}vw`,
      `--rot:${Math.round(Math.random() * 720 - 360)}deg`,
      `--dur:${(1.8 + Math.random() * 1.6).toFixed(2)}s`,
      `animation-delay:${(Math.random() * 0.5).toFixed(2)}s`,
      `width:${6 + Math.round(Math.random() * 6)}px`,
      `height:${10 + Math.round(Math.random() * 8)}px`,
    ].join(';');
    layer.append(p);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 4200);
}
