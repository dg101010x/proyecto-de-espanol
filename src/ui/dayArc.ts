import type { Answer } from '../state';

/**
 * The day as an arc from sunrise (7:00 a. m.) to moon (10:00 p. m.) with one
 * node per stop. Start screen: an empty day ahead. Results: each node shows
 * whether that decision was healthy (check) or not (x).
 */
export function dayArc(count: number, answers: (Answer | null)[] = [], labelled = false): string {
  const cx = 300;
  const cy = 300;
  const r = 250;
  const nodes = Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const a = Math.PI * (1 - t);
    const x = cx + Math.cos(a) * r;
    const y = cy - Math.sin(a) * r;
    const ans = answers[i];
    const fill = ans ? (ans.healthy ? '#17794A' : '#F28C28') : '#FFFAF0';
    const mark = ans
      ? ans.healthy
        ? `<path d="M${x - 7} ${y}l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<path d="M${x - 5.5} ${y - 5.5}l11 11M${x + 5.5} ${y - 5.5}l-11 11" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>`
      : `<text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="14" fill="#1F2A44">${i + 1}</text>`;
    return `<g class="arc-node" style="--i:${i}"><circle cx="${x}" cy="${y}" r="15" fill="${fill}" stroke="#1F2A44" stroke-width="3"/>${mark}</g>`;
  }).join('');

  const sun = `<g transform="translate(${cx - r} ${cy + 62})"><circle r="20" fill="#FFC83D" stroke="#1F2A44" stroke-width="3"/>
    <g stroke="#1F2A44" stroke-width="3" stroke-linecap="round"><path d="M0-30v-7M-21-21l-5-5M21-21l5-5M-30 0h-7M30 0h7"/></g></g>`;
  const moon = `<g transform="translate(${cx + r} ${cy + 62})"><circle r="20" fill="#2E3E63" stroke="#1F2A44" stroke-width="3"/><circle cx="-7" cy="-4" r="16" fill="#FFF4DC"/></g>`;
  const labels = labelled
    ? `<text x="${cx - r}" y="${cy + 110}" text-anchor="middle" class="arc-label">7:00 a. m.</text>
       <text x="${cx + r}" y="${cy + 110}" text-anchor="middle" class="arc-label">10:00 p. m.</text>`
    : '';

  return `<svg class="day-arc" viewBox="0 -10 600 430" aria-hidden="true">
    <path d="M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="#1F2A44" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>
    ${nodes}${sun}${moon}${labels}
  </svg>`;
}
