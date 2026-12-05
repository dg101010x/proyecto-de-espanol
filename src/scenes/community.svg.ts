import { choice, hand, person, phone, scene, tree, type SceneRender } from './kit';

const bag = (x: number, y: number) =>
  `<path class="k" d="M${x - 26} ${y}c-6-40 4-70 26-70s32 30 26 70z" fill="#1F2A44"/><path d="M${x - 8} ${y - 70}l8-14 8 14" stroke="#1F2A44" stroke-width="4" fill="none"/>`;

/** Stop 9 · a neighborhood park cleanup; the flyer is in your hands. */
export const community: SceneRender = () =>
  scene('community', 'La limpieza del parque: vecinos con guantes y bolsas plantan un árbol; tienes el folleto en las manos.', {
    back: `
      <rect width="1200" height="800" fill="#FFCF9E"/>
      <circle class="k" cx="960" cy="200" r="56" fill="#FFB347"/>
      <path class="k" d="M0 330c200-40 500-50 700-20s380 30 500 0v100H0z" fill="#7FB08A"/>
      ${tree(300, 340, 0.55)}${tree(1060, 350, 0.65, '#58A96F')}
      <g transform="translate(470 120)">
        <rect class="k" x="0" y="0" width="300" height="80" rx="10" fill="#17794A"/>
        <text x="150" y="52" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="34" fill="#FFFAF0">Parque Central</text>
        <rect class="k" x="40" y="80" width="14" height="140" fill="#8A5A3B"/><rect class="k" x="246" y="80" width="14" height="140" fill="#8A5A3B"/>
      </g>
      <g class="amb-sway" style="transform-origin:600px 60px">
        <path d="M360 60q240 40 480 0" stroke="#1F2A44" stroke-width="3" fill="none"/>
        ${['#C8431F', '#FFC83D', '#17794A', '#9FD3E8', '#F28C28', '#C8431F', '#FFC83D'].map((c, i) => `<path class="k-thin" d="M${400 + i * 60} ${66 + Math.sin((i / 6) * Math.PI) * 14}l14 34 14-34z" fill="${c}"/>`).join('')}
      </g>`,
    mid: `
      <path d="M0 400h1200v400H0z" fill="#9CCB7F"/>
      <path class="k" d="M500 400h200l120 400H380z" fill="#E9DFCB"/>
      ${choice(
        0,
        'Los voluntarios',
        `${person(300, 520, 0.68, '#FFC83D', '#2A1D15', { skin: '#8D5A3B', extra: '<rect class="k" x="38" y="-56" width="20" height="22" rx="6" fill="#17794A"/>' })}
         ${bag(370, 540)}
         ${person(860, 515, 0.66, '#9FD3E8', '#C98B5C', { skin: '#E0AC7E', extra: '<rect class="k" x="-58" y="-56" width="20" height="22" rx="6" fill="#17794A"/>' })}
         <g transform="translate(700 510)">
           <path class="k" d="M-70 10c10-30 130-30 140 0z" fill="#8A5A3B"/>
           <rect class="k" x="-6" y="-120" width="12" height="120" fill="#8A5A3B"/>
           <g class="amb-leaf" style="transform-origin:0px -120px">
             <circle class="k" cx="0" cy="-140" r="38" fill="#58A96F"/><circle class="k" cx="-28" cy="-118" r="24" fill="#58A96F"/><circle class="k" cx="28" cy="-118" r="24" fill="#58A96F"/>
           </g>
           <path class="k" d="M60-60l40 70" stroke="#8A5A3B" stroke-width="8" fill="none"/>
           <path class="k" d="M88-4l36 6-10 30-36-6z" fill="#C9CED8"/>
         </g>
         ${person(1000, 525, 0.62, '#C8431F', '#1F2A44', { wave: true, skin: '#C98B62' })}`,
      )}
      <g transform="translate(180 560)">
        <rect class="k" x="0" y="0" width="80" height="110" rx="8" fill="#17794A"/>
        <rect class="k" x="-6" y="-12" width="92" height="20" rx="6" fill="#11603A"/>
        <path d="M24 40l16-20 16 20M30 70h20" stroke="#FFFAF0" stroke-width="5" fill="none"/>
      </g>
      <g fill="#FFFAF0" stroke="#1F2A44" stroke-width="3">
        <path d="M560 650l30-10 6 16-30 10z"/><path d="M640 700l24 4-2 16-24-4z"/>
        <circle cx="470" cy="610" r="10" fill="#C8431F"/>
      </g>`,
    props: `
      ${choice(1, 'Ver videos', phone(1050, 700, 18, 0.9))}`,
    fore: `
      <g transform="translate(600 640) rotate(-3)">
        <rect class="k" x="-200" y="-150" width="400" height="300" rx="8" fill="#FFFAF0" stroke-width="5"/>
        <rect x="-200" y="-150" width="400" height="80" fill="#17794A"/>
        <rect class="k" x="-200" y="-150" width="400" height="300" rx="8" fill="none" stroke-width="5"/>
        <text x="0" y="-100" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="34" fill="#FFFAF0">Limpieza del parque</text>
        <text x="0" y="-26" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="40" fill="#C8431F">¡Voluntarios!</text>
        <text x="0" y="20" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="22" fill="#1F2A44">Sábado · 5:00 p. m.</text>
        <text x="0" y="52" text-anchor="middle" font-family="Nunito" font-weight="700" font-size="20" fill="#4A5571">#ParqueLimpio · ¡Inscríbete!</text>
        <circle class="k" cx="140" cy="100" r="30" fill="#FFC83D"/>
        <path d="M126 100l10 10 18-20" stroke="#1F2A44" stroke-width="5" fill="none"/>
      </g>
      ${hand(390, 860, 24, 'grip', false)}
      ${hand(810, 860, -24, 'grip', true)}`,
  });
