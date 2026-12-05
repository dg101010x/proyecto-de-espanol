// Shared drawing helpers for the first-person scenes.
// Every scene is an inline SVG, viewBox 0 0 1200 800, split into four layers
// (back, mid, props, fore) so parallax and lighting can target them.
// Keep key props inside x 120–1080: narrow screens crop the sides.

export interface SceneCtx {
  /** Full avatar SVG, used by the bathroom mirror. */
  avatar: string;
}

export type SceneRender = (ctx: SceneCtx) => string;

export const INK = '#1F2A44';
export const W = 1200;
export const H = 800;

/** Wraps the four layers in an <svg>. Layers move with parallax at their data-depth. */
export function scene(
  id: string,
  label: string,
  layers: { back: string; mid: string; props: string; fore: string },
): string {
  return `<svg class="scene-svg" data-scene="${id}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
    <g class="layer layer-back" data-depth="0.15"><g class="drift">${layers.back}</g></g>
    <g class="layer layer-mid" data-depth="0.35"><g class="drift">${layers.mid}</g></g>
    <g class="layer layer-props" data-depth="0.6"><g class="drift">${layers.props}</g></g>
    <g class="layer layer-fore" data-depth="1"><g class="drift">${layers.fore}</g></g>
  </svg>`;
}

/** A clickable group that maps to an option (original index) for in-world choices. */
export const choice = (optionIndex: number, label: string, body: string) =>
  `<g class="hotspot" data-choice="${optionIndex}" aria-label="${label}">${body}</g>`;

type HandKind = 'open' | 'grip' | 'pencil' | 'flat';

/**
 * First-person hand reaching in from the bottom edge. Local origin is the wrist,
 * fingers point toward -y. Sleeve color follows the outfit via --sleeve.
 */
export function hand(x: number, y: number, rot = 0, kind: HandKind = 'open', flip = false, s = 1): string {
  const sx = flip ? -s : s;
  const sleeve = `
    <path class="k sleeve" d="M-46 30 L-52 420 L52 420 L46 30 Z"/>
    <rect class="k sleeve-cuff" x="-50" y="14" width="100" height="34" rx="14"/>`;
  const palm = `<path class="k skin" d="M-38 -6C-40-40-32-60-20-62h40c12 2 20 22 18 56-2 22-18 30-38 30s-36-8-38-30z"/>`;
  let fingers = '';
  if (kind === 'open') {
    fingers = `
      <rect class="k skin" x="-38" y="-112" width="20" height="62" rx="10" transform="rotate(-6 -28 -60)"/>
      <rect class="k skin" x="-17" y="-124" width="20" height="72" rx="10"/>
      <rect class="k skin" x="4" y="-120" width="20" height="68" rx="10"/>
      <rect class="k skin" x="24" y="-102" width="18" height="52" rx="9" transform="rotate(7 32 -52)"/>
      <path class="k skin" d="M-34-12c-22-6-40-22-38-36 2-12 16-10 26 2l14 14z"/>`;
  } else if (kind === 'grip') {
    fingers = `
      <rect class="k skin" x="-42" y="-92" width="84" height="40" rx="18"/>
      <path class="k-thin" d="M-20-90v30M0-92v32M20-90v30" fill="none"/>
      <path class="k skin" d="M-38-20c-14-14-16-34-2-42 10-6 22 2 26 14z"/>`;
  } else if (kind === 'pencil') {
    fingers = `
      <rect class="k skin" x="-40" y="-86" width="80" height="36" rx="16"/>
      <g transform="rotate(-38 0 -80)">
        <rect class="k" x="-8" y="-210" width="16" height="140" fill="#FFC83D"/>
        <path class="k" d="M-8-210l8-26 8 26z" fill="#F6E6C2"/>
        <path d="M-3-228l3-8 3 8z" fill="${INK}"/>
        <rect class="k" x="-8" y="-82" width="16" height="16" fill="#F28C28"/>
      </g>
      <rect class="k skin" x="-6" y="-112" width="20" height="54" rx="10" transform="rotate(-20 4 -60)"/>
      <path class="k skin" d="M-38-18c-16-10-20-30-8-40 10-8 24 0 28 14z"/>`;
  } else {
    fingers = `
      <rect class="k skin" x="-40" y="-100" width="20" height="50" rx="10" transform="rotate(-70 -30 -55)"/>
      <rect class="k skin" x="-36" y="-118" width="80" height="58" rx="24"/>
      <path class="k-thin" d="M-16-116v40M4-118v42M24-116v40" fill="none"/>`;
  }
  return `<g class="hand" transform="translate(${x} ${y}) rotate(${rot}) scale(${sx} ${s})">${sleeve}${palm}${fingers}</g>`;
}

let clipId = 0;

/** Window with sky, optional sun or moon, and curtains that sway. */
export function windowFrame(
  x: number,
  y: number,
  w: number,
  h: number,
  sky: string,
  inner = '',
  curtain = '#C8431F',
): string {
  const cid = `wc${++clipId}`;
  return `
    <clipPath id="${cid}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>
    <rect class="k" x="${x}" y="${y}" width="${w}" height="${h}" fill="${sky}"/>
    <g clip-path="url(#${cid})">${inner}</g>
    <path class="k" d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" fill="none" stroke-width="8"/>
    <rect class="k" x="${x - 12}" y="${y + h - 4}" width="${w + 24}" height="18" rx="4" fill="#FFFAF0"/>
    <g class="amb-sway" style="transform-origin:${x}px ${y}px">
      <path class="k" d="M${x - 24} ${y - 14}h${w * 0.28}c-10 ${h * 0.4} 4 ${h * 0.8} -10 ${h + 10}h-${w * 0.24}z" fill="${curtain}"/>
    </g>
    <g class="amb-sway amb-delay" style="transform-origin:${x + w}px ${y}px">
      <path class="k" d="M${x + w + 24} ${y - 14}h-${w * 0.28}c10 ${h * 0.4} -4 ${h * 0.8} 10 ${h + 10}h${w * 0.24}z" fill="${curtain}"/>
    </g>
    <rect class="k" x="${x - 40}" y="${y - 24}" width="${w + 80}" height="14" rx="7" fill="#1F2A44"/>`;
}

/** Analog wall clock with ticking second hand. */
export function wallClock(cx: number, cy: number, r: number, hour: number, minute = 0): string {
  const ha = ((hour % 12) + minute / 60) * 30;
  const ma = minute * 6;
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    return `<line x1="${cx + Math.sin(a) * r * 0.78}" y1="${cy - Math.cos(a) * r * 0.78}" x2="${cx + Math.sin(a) * r * 0.9}" y2="${cy - Math.cos(a) * r * 0.9}" stroke="${INK}" stroke-width="${i % 3 ? 3 : 5}" stroke-linecap="round"/>`;
  }).join('');
  return `
    <circle class="k" cx="${cx}" cy="${cy}" r="${r}" fill="#FFFAF0" stroke-width="6"/>
    ${ticks}
    <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r * 0.48}" stroke="${INK}" stroke-width="7" stroke-linecap="round" transform="rotate(${ha} ${cx} ${cy})"/>
    <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r * 0.72}" stroke="${INK}" stroke-width="5" stroke-linecap="round" transform="rotate(${ma} ${cx} ${cy})"/>
    <line class="amb-tick" x1="${cx}" y1="${cy + 8}" x2="${cx}" y2="${cy - r * 0.78}" stroke="#C8431F" stroke-width="2.5" style="transform-origin:${cx}px ${cy}px"/>
    <circle cx="${cx}" cy="${cy}" r="6" fill="#C8431F" stroke="${INK}" stroke-width="2"/>`;
}

/** Simple cartoon person (seen from behind or front) used for classmates, family, neighbors. */
export function person(
  x: number,
  y: number,
  s: number,
  shirt: string,
  hair: string,
  opts: { back?: boolean; skin?: string; wave?: boolean; sad?: boolean; extra?: string } = {},
): string {
  const skin = opts.skin ?? '#C98B62';
  const face = opts.back
    ? `<path class="k" d="M-34-150c0-30 68-30 68 0v10h-68z" fill="${hair}"/>`
    : `<circle cx="-11" cy="-140" r="4" fill="${INK}"/><circle cx="11" cy="-140" r="4" fill="${INK}"/>
       ${opts.sad ? `<path d="M-10-120q10-8 20 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>` : `<path d="M-11-126q11 10 22 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`}
       <path class="k" d="M-36-146c-2-34 72-34 72 0-14-12-50-14-72 0z" fill="${hair}"/>`;
  const wave = opts.wave
    ? `<g class="amb-wave" style="transform-origin:${30}px ${-90}px"><path class="k" d="M30-90l38-52" fill="none" stroke="${INK}" stroke-width="18"/><path d="M30-90l38-52" stroke="${shirt}" stroke-width="12" stroke-linecap="round"/><circle class="k" cx="70" cy="-146" r="12" fill="${skin}"/></g>`
    : '';
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${wave}
    <path class="k" d="M-44 0c0-50 10-90 44-90s44 40 44 90z" fill="${shirt}"/>
    <circle class="k" cx="0" cy="-138" r="38" fill="${opts.back ? hair : skin}"/>
    ${face}
    ${opts.extra ?? ''}
  </g>`;
}

/** Small leafy tree with swaying canopy. */
export function tree(x: number, y: number, s = 1, leaf = '#3E9B5F'): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path class="k" d="M-12 0l4-120h16l4 120z" fill="#8A5A3B"/>
    <g class="amb-leaf" style="transform-origin:0px -120px">
      <circle class="k" cx="-40" cy="-150" r="48" fill="${leaf}"/>
      <circle class="k" cx="40" cy="-150" r="48" fill="${leaf}"/>
      <circle class="k" cx="0" cy="-196" r="56" fill="${leaf}"/>
      <path d="M-30-180q10-14 24-10M20-150q10-12 22-6" stroke="#FFFAF0" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/>
    </g>
  </g>`;
}

export const sparkle = (x: number, y: number, r: number, fill = '#FFC83D') =>
  `<path class="k-thin" d="M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3}-${r * 0.7} ${r * 0.3}-${r * 0.3} ${r * 0.7}-${r * 0.3}-${r * 0.7}-${r * 0.7}-${r * 0.3} ${r * 0.7}-${r * 0.3}z" fill="${fill}"/>`;

/** Smartphone; `glow` adds the pulsing notification light. */
export function phone(x: number, y: number, rot = 0, s = 1, screen = '#2E3E63', glow = true, extra = ''): string {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <rect class="k" x="-34" y="-62" width="68" height="124" rx="12" fill="${INK}"/>
    <rect x="-27" y="-52" width="54" height="100" rx="6" fill="${screen}"/>
    ${glow ? `<g class="amb-glow"><rect x="-22" y="-44" width="44" height="14" rx="4" fill="#FFC83D"/><rect x="-22" y="-26" width="44" height="14" rx="4" fill="#9FD3E8"/><rect x="-22" y="-8" width="32" height="14" rx="4" fill="#F28C28"/></g>` : ''}
    ${extra}
  </g>`;
}
