import type { Mood, Outfit } from '../content/types';

/**
 * Face-on-body avatar as an SVG string. viewBox 0 0 200 300.
 * The face photo sits in a circular clip with a white ring and navy outline.
 * Only the body animates; the face <image> is never scaled non-uniformly
 * (preserveAspectRatio slice keeps its proportions).
 */

let uid = 0;

export interface AvatarOptions {
  faceUrl: string | null;
  /** Show a dashed "tu cara" stand-in instead of a face (start screen). */
  placeholder?: boolean;
  outfit: Outfit;
  mood: Mood;
  /** Accessible label; omit for decorative copies. */
  label?: string;
  className?: string;
}

interface OutfitStyle {
  top: string;
  topDark: string;
  bottom: string;
  shoe: string;
  sleeveLong: boolean;
  legsLong: boolean;
  detail: (id: string) => string;
}

const INK = '#1F2A44';

const OUTFITS: Record<Outfit, OutfitStyle> = {
  pajamas: {
    top: '#9FD3E8',
    topDark: '#6FB5D2',
    bottom: '#9FD3E8',
    shoe: '#FFE08A',
    sleeveLong: true,
    legsLong: true,
    detail: () => `
      <g fill="#FFF4DC" stroke="none">
        <path d="M84 150l3 6 6 1-4 4 1 6-6-3-5 3 1-6-4-4 6-1z"/>
        <path d="M118 176l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z"/>
        <path d="M110 140l2 3 3 1-2 2 1 3-3-1-3 1 1-3-2-2 3-1z"/>
      </g>
      <path d="M100 128v76" stroke="${INK}" stroke-width="2" stroke-dasharray="1 9" stroke-linecap="round"/>`,
  },
  casual: {
    top: '#C8431F',
    topDark: '#A3361A',
    bottom: '#3B5B8C',
    shoe: '#FFFFFF',
    sleeveLong: false,
    legsLong: true,
    detail: () => `
      <circle cx="100" cy="160" r="13" fill="#FFC83D" stroke="${INK}" stroke-width="2.5"/>
      <g stroke="#FFC83D" stroke-width="3" stroke-linecap="round">
        <path d="M100 139v-5M100 181v5M79 160h-5M121 160h5M85 145l-3-3M115 145l3-3M85 175l-3 3M115 175l3 3"/>
      </g>`,
  },
  school: {
    top: '#FFC83D',
    topDark: '#E0A92A',
    bottom: '#1F2A44',
    shoe: '#C8431F',
    sleeveLong: false,
    legsLong: true,
    detail: () => `
      <path d="M88 124l12 14 12-14" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M100 138v30" stroke="${INK}" stroke-width="2"/>
      <circle cx="100" cy="148" r="2" fill="${INK}"/><circle cx="100" cy="160" r="2" fill="${INK}"/>
      <path d="M70 128c-4 20-4 50 0 74M130 128c4 20 4 50 0 74" stroke="#C8431F" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  },
  sport: {
    top: '#17794A',
    topDark: '#11603A',
    bottom: '#FFFFFF',
    shoe: '#1F2A44',
    sleeveLong: false,
    legsLong: false,
    detail: () => `
      <path d="M80 128v76M120 128v76" stroke="#FFFFFF" stroke-width="4"/>
      <text x="100" y="176" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="30" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5">10</text>`,
  },
};

function arms(mood: Mood, o: OutfitStyle): string {
  const sleeve = o.top;
  const s = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  // Each arm: sleeve (thick stroke) + forearm (skin) + hand.
  const arm = (d: string, hand: [number, number], sleeveD: string) => `
    <path d="${d}" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>
    <path d="${d}" fill="none" class="skin-stroke" stroke-width="11" stroke-linecap="round"/>
    <path d="${sleeveD}" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round"/>
    <path d="${sleeveD}" fill="none" stroke="${sleeve}" stroke-width="15" stroke-linecap="round"/>
    <circle cx="${hand[0]}" cy="${hand[1]}" r="10" class="skin" ${s}/>`;

  if (mood === 'happy') {
    const l = o.sleeveLong ? 'M68 136L40 96' : 'M68 136L54 116';
    const r = o.sleeveLong ? 'M132 136L160 96' : 'M132 136L146 116';
    return `<g class="av-arm av-arm-l">${arm('M68 136L36 88', [33, 82], l)}</g>
            <g class="av-arm av-arm-r">${arm('M132 136L164 88', [167, 82], r)}</g>`;
  }
  if (mood === 'sad') {
    const l = o.sleeveLong ? 'M70 140L62 196' : 'M70 140L67 162';
    const r = o.sleeveLong ? 'M130 140L138 196' : 'M130 140L133 162';
    return `<g class="av-arm">${arm('M70 140L60 204', [59, 210], l)}</g>
            <g class="av-arm">${arm('M130 140L140 204', [141, 210], r)}</g>`;
  }
  const l = o.sleeveLong ? 'M68 136L52 192' : 'M68 136L61 160';
  const r = o.sleeveLong ? 'M132 136L148 192' : 'M132 136L139 160';
  return `<g class="av-arm">${arm('M68 136L50 198', [48, 204], l)}</g>
          <g class="av-arm">${arm('M132 136L150 198', [152, 204], r)}</g>`;
}

function legs(o: OutfitStyle): string {
  const leg = (x: number) =>
    o.legsLong
      ? `<rect x="${x}" y="200" width="24" height="64" rx="8" fill="${o.bottom}" stroke="${INK}" stroke-width="3"/>`
      : `<rect x="${x}" y="200" width="24" height="30" rx="8" fill="${o.bottom}" stroke="${INK}" stroke-width="3"/>
         <rect x="${x + 3}" y="228" width="18" height="36" rx="6" class="skin" stroke="${INK}" stroke-width="3"/>
         <rect x="${x + 2}" y="244" width="20" height="20" rx="4" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>`;
  const sh = `fill="${o.shoe}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
  return `${leg(74)}${leg(102)}
    <path d="M98 278v-8c0-6-3-10-9-10h-14c-9 0-15 6-15 14v4z" ${sh}/>
    <path d="M102 278v-8c0-6 3-10 9-10h14c9 0 15 6 15 14v4z" ${sh}/>`;
}

function defaultFace(mood: Mood, cx: number, cy: number): string {
  // An illustrated sun face used for "Jugar sin foto". It changes expression with mood.
  const mouth =
    mood === 'happy'
      ? `<path d="M${cx - 16} ${cy + 8}q16 18 32 0z" fill="${INK}"/>`
      : mood === 'sad'
        ? `<path d="M${cx - 12} ${cy + 18}q12 -12 24 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`
        : `<path d="M${cx - 12} ${cy + 10}q12 10 24 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
  return `
    <circle cx="${cx}" cy="${cy}" r="46" fill="#FFC83D"/>
    <circle cx="${cx - 26}" cy="${cy + 8}" r="7" fill="#F28C28" opacity=".55"/>
    <circle cx="${cx + 26}" cy="${cy + 8}" r="7" fill="#F28C28" opacity=".55"/>
    <ellipse cx="${cx - 14}" cy="${cy - 8}" rx="4.5" ry="6" fill="${INK}"/>
    <ellipse cx="${cx + 14}" cy="${cy - 8}" rx="4.5" ry="6" fill="${INK}"/>
    ${mouth}`;
}

/** Escapes text for use inside a double-quoted attribute (nicknames and photo URLs come from other players). */
const attr = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function avatarSvg({ faceUrl, placeholder, outfit, mood, label, className = '' }: AvatarOptions): string {
  const id = `av${++uid}`;
  const o = OUTFITS[outfit];
  const headCx = 100;
  const headCy = 66;
  const tilt = mood === 'sad' ? 'rotate(-9 100 118)' : '';
  const slump = mood === 'sad' ? 'translate(0 6)' : '';
  const a11y = label ? `role="img" aria-label="${attr(label)}"` : 'aria-hidden="true"';

  const face = placeholder
    ? `<circle cx="${headCx}" cy="${headCy}" r="46" fill="#FFF4DC"/>
       <ellipse cx="${headCx}" cy="${headCy}" rx="30" ry="38" fill="none" stroke="#C8431F" stroke-width="3" stroke-dasharray="7 6"/>
       <text x="${headCx}" y="${headCy - 2}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="15" fill="#C8431F">TU</text>
       <text x="${headCx}" y="${headCy + 16}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="15" fill="#C8431F">CARA</text>`
    : faceUrl
    ? `<image href="${attr(faceUrl)}" x="${headCx - 46}" y="${headCy - 46}" width="92" height="92" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id}-clip)"/>`
    : defaultFace(mood, headCx, headCy);

  const extras =
    mood === 'happy'
      ? `<g class="av-sparkles" fill="#FFC83D" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round">
          <path d="M22 40l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/>
          <path d="M176 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>
          <path d="M182 150l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z"/>
        </g>`
      : mood === 'sad'
        ? `<g class="av-cloud">
            <path d="M128 10c-4-10 10-16 16-8 4-8 18-6 18 4 10 0 12 14 2 16h-34c-10 0-12-12-2-12z" fill="#C9CED8" stroke="${INK}" stroke-width="2.5"/>
            <path d="M138 30l-3 7M150 30l-3 7M162 30l-3 7" stroke="#8FA3C0" stroke-width="2.5" stroke-linecap="round"/>
          </g>
          <path class="av-sweat" d="M154 58c4 6 6 10 6 13a6 6 0 0 1-12 0c0-3 2-7 6-13z" fill="#9FD3E8" stroke="${INK}" stroke-width="2.5"/>`
        : '';

  return `<svg class="avatar mood-${mood} outfit-${outfit} ${className}" viewBox="0 0 200 300" ${a11y} xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="${id}-clip"><circle cx="${headCx}" cy="${headCy}" r="46"/></clipPath></defs>
    <ellipse cx="100" cy="282" rx="58" ry="9" fill="${INK}" opacity=".15"/>
    <g class="av-body">
      <g transform="${slump}">
        ${legs(o)}
        <g class="av-arms">${arms(mood, o)}</g>
        <path d="M66 128c0-8 8-14 16-14h36c8 0 16 6 16 14l4 76H62z" fill="${o.top}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M66 196h68v8H62z" fill="${o.topDark}" opacity=".6"/>
        ${o.detail(id)}
        <rect x="90" y="106" width="20" height="14" rx="5" class="skin" stroke="${INK}" stroke-width="3"/>
      </g>
      <g class="av-head" transform="${tilt}">
        <circle cx="${headCx}" cy="${headCy}" r="55" fill="${INK}"/>
        <circle cx="${headCx}" cy="${headCy}" r="52" fill="#FFFFFF"/>
        ${face}
        <circle cx="${headCx}" cy="${headCy}" r="46" fill="none" stroke="${INK}" stroke-width="2"/>
      </g>
      ${extras}
    </g>
  </svg>`;
}
