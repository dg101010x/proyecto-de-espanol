import { choice, hand, scene, sparkle, type SceneRender } from './kit';

/** Stop 2 · the mirror moment: your face on your body, reflected. */
export const bathroom: SceneRender = ({ avatar }) => {
  const reflected = avatar.replace('<svg ', '<svg x="485" y="112" width="230" height="345" ');
  const tiles = Array.from({ length: 14 }, (_, i) => `<path d="M${i * 90} 0v540"/>`).join('') +
    Array.from({ length: 7 }, (_, i) => `<path d="M0 ${i * 90}h1200"/>`).join('');
  return scene('bathroom', 'El baño: en el espejo ves tu avatar con tu cara.', {
    back: `
      <rect width="1200" height="800" fill="#CFEAF2"/>
      <g stroke="#A9D3E2" stroke-width="4">${tiles}</g>
      <rect y="520" width="1200" height="280" fill="#9FD3E8"/>
      <g transform="translate(70 120)">
        <rect class="k" width="180" height="20" rx="6" fill="#FFFAF0"/>
        <rect class="k" x="12" y="-64" width="34" height="64" rx="8" fill="#C8431F"/>
        <rect class="k" x="56" y="-80" width="30" height="80" rx="8" fill="#FFC83D"/>
        <rect class="k" x="96" y="-50" width="40" height="50" rx="10" fill="#17794A"/>
        <circle class="k" cx="156" cy="-24" r="22" fill="#FFFAF0"/>
      </g>
      <g transform="translate(980 120)">
        <path class="k" d="M30 70h80l-10 70H40z" fill="#C8431F"/>
        <path class="k" d="M70 70c-30-40-50-50-60-40M70 70c0-40 10-60 30-64M70 70c20-30 40-40 54-30" fill="none" stroke="#17794A" stroke-width="10"/>
      </g>`,
    mid: `
      <g>
        ${[420, 520, 620, 720, 780].slice(0, 4).map((x) => `<circle class="k amb-glow" cx="${x + 40}" cy="38" r="18" fill="#FFE08A"/>`).join('')}
        <rect class="k" x="400" y="40" width="400" height="10" fill="#1F2A44"/>
      </g>
      ${choice(
        0,
        'El espejo',
        `<rect class="k" x="370" y="70" width="460" height="420" rx="36" fill="#FFFAF0" stroke-width="6"/>
         <rect class="k" x="392" y="92" width="416" height="376" rx="22" fill="#E6F4F8"/>
         <g opacity=".7" stroke="#BFDDE7" stroke-width="3">${Array.from({ length: 5 }, (_, i) => `<path d="M${392 + i * 90} 92v376"/>`).join('')}</g>
         <rect x="392" y="380" width="416" height="88" fill="#CFE6EE"/>
         <path d="M420 120l60-20M420 150l100-34" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity=".9"/>
         ${reflected}
         <g transform="translate(720 120) rotate(6)">
           <rect class="k" width="70" height="66" fill="#FFE08A"/>
           <text x="35" y="30" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="16" fill="#1F2A44">¡Tú</text>
           <text x="35" y="50" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="16" fill="#1F2A44">puedes!</text>
         </g>
         ${sparkle(450, 420, 18)}${sparkle(760, 260, 12)}`,
      )}
      <g transform="translate(940 260)">
        <circle class="k" cx="60" cy="0" r="26" fill="none" stroke-width="8"/>
        <path class="k amb-sway" d="M20 20h80v180c-10 10-30 14-40 4-10 10-30 6-40-4z" fill="#F28C28" style="transform-origin:60px 20px"/>
        <path d="M24 170h72" stroke="#FFFAF0" stroke-width="8"/>
      </g>`,
    props: `
      <rect class="k" x="-20" y="520" width="1240" height="60" fill="#FFFAF0"/>
      <rect class="k" x="0" y="580" width="1200" height="240" fill="#E9DFCB"/>
      <ellipse class="k" cx="600" cy="560" rx="170" ry="30" fill="#FFFFFF"/>
      <ellipse cx="600" cy="562" rx="130" ry="18" fill="#D7ECF2"/>
      <path class="k" d="M600 520v-46h50v18" fill="none" stroke-width="12"/>
      <path class="k" d="M600 520v-46h50v18" fill="none" stroke="#C9CED8" stroke-width="6"/>
      <circle class="k" cx="560" cy="510" r="10" fill="#9FD3E8"/><circle class="k" cx="640" cy="510" r="10" fill="#C8431F"/>
      <g transform="translate(330 430)">
        <path class="k" d="M0 30h60l-6 90H6z" fill="#9FD3E8"/>
        <rect class="k" x="12" y="-40" width="10" height="90" rx="4" fill="#C8431F" transform="rotate(-10 17 50)"/>
        <rect class="k" x="8" y="-56" width="18" height="24" rx="4" fill="#FFFAF0" transform="rotate(-10 17 50)"/>
        <rect class="k" x="36" y="-30" width="10" height="80" rx="4" fill="#17794A" transform="rotate(12 41 50)"/>
      </g>
      <g transform="translate(810 486)">
        <path class="k" d="M0 0h90l20 20-20 20H0z" fill="#FFFAF0"/>
        <rect class="k" x="-24" y="4" width="26" height="32" rx="4" fill="#C8431F"/>
        <path d="M20 14h50" stroke="#9FD3E8" stroke-width="6"/>
      </g>
      <g transform="translate(220 440)">
        <rect class="k" x="0" y="20" width="56" height="80" rx="14" fill="#FFC83D"/>
        <rect class="k" x="18" y="-6" width="20" height="28" fill="#FFFAF0"/>
        <path class="k" d="M28-6h26" fill="none" stroke-width="8"/>
      </g>
      <g class="amb-float">
        <circle cx="560" cy="440" r="10" fill="#FFFFFF" stroke="#9FD3E8" stroke-width="3"/>
        <circle cx="586" cy="420" r="6" fill="#FFFFFF" stroke="#9FD3E8" stroke-width="3"/>
      </g>`,
    fore: `
      ${hand(250, 790, 22, 'open', false, 1.1)}
      ${hand(950, 790, -22, 'open', true, 1.1)}`,
  });
};
