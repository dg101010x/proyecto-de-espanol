import { choice, hand, person, scene, type SceneRender } from './kit';

/** Stop 7 · the cafeteria line, tray in hand. */
export const cafeteria: SceneRender = () =>
  scene('cafeteria', 'La cafetería: hay ensalada con pollo y manzana, papas fritas y pizza, y caramelos en la caja.', {
    back: `
      <rect width="1200" height="800" fill="#FFF0D0"/>
      <g fill="#F7DFAE">${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 130}" y="0" width="65" height="360"/>`).join('')}</g>
      <g transform="translate(360 50)">
        <rect class="k" width="480" height="190" rx="12" fill="#1F2A44"/>
        <text x="240" y="50" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="34" fill="#FFC83D">Menú del día</text>
        <text x="40" y="96" font-family="Nunito" font-weight="700" font-size="22" fill="#FFFAF0">Ensalada con pollo</text>
        <text x="40" y="132" font-family="Nunito" font-weight="700" font-size="22" fill="#FFFAF0">Pizza · Papas fritas</text>
        <text x="40" y="168" font-family="Nunito" font-weight="700" font-size="22" fill="#FFFAF0">Fruta · Agua · Leche</text>
        <circle class="k" cx="420" cy="130" r="30" fill="#C8431F"/><path d="M420 100q8-14 20-12" stroke="#17794A" stroke-width="6" fill="none"/>
      </g>
      ${person(160, 410, 0.7, '#FFFAF0', '#1F2A44', { skin: '#C98B62', extra: '<path class="k" d="M-40-176h80l-6-22h-68z" fill="#FFFAF0"/>' })}
      ${person(1050, 420, 0.7, '#9FD3E8', '#5A3825', { back: true })}`,
    mid: `
      <path class="k" d="M0 360h1200v80H0z" fill="#C9CED8"/>
      <path d="M0 380h1200" stroke="#E6E9EF" stroke-width="8"/>
      <path class="k" d="M0 440h1200v120H0z" fill="#8F96A8"/>
      <g stroke="#1F2A44" stroke-width="3" fill="#C9CED8">${Array.from({ length: 6 }, (_, i) => `<rect x="${20 + i * 200}" y="460" width="160" height="80" rx="8"/>`).join('')}</g>
      <path d="M60 300h1080" stroke="#9FD3E8" stroke-width="10" opacity=".5"/>
      ${choice(
        0,
        'Ensalada con pollo y manzana',
        `<g transform="translate(330 330)">
           <ellipse class="k" cx="0" cy="40" rx="110" ry="34" fill="#FFFFFF"/>
           <circle class="k" cx="-40" cy="20" r="30" fill="#58A96F"/><circle class="k" cx="0" cy="8" r="32" fill="#7FB08A"/><circle class="k" cx="40" cy="20" r="28" fill="#58A96F"/>
           <circle class="k" cx="-20" cy="10" r="10" fill="#C8431F"/><circle class="k" cx="26" cy="4" r="9" fill="#C8431F"/>
           <path class="k" d="M-10 26h40l-6 14h-40z" fill="#F6E6C2"/><path class="k" d="M-40 36h34l-4 12h-34z" fill="#F6E6C2"/>
           <circle class="k" cx="110" cy="10" r="30" fill="#C8431F"/><path d="M110-20q6-16 20-14" stroke="#17794A" stroke-width="6" fill="none"/>
           <ellipse cx="100" cy="0" rx="8" ry="5" fill="#FFFFFF" opacity=".7"/>
         </g>`,
      )}
      ${choice(
        1,
        'Papas fritas y pizza entera',
        `<g transform="translate(800 320)">
           <circle class="k" cx="0" cy="40" r="96" fill="#E8A040"/>
           <circle class="k" cx="0" cy="40" r="80" fill="#FFC83D"/>
           ${[[-30, 10], [30, 20], [0, 70], [-40, 70], [40, 74], [10, -10]].map(([x, y]) => `<circle class="k" cx="${x}" cy="${y + 10}" r="12" fill="#C8431F"/>`).join('')}
           <path d="M0-40v160M-80 40h160M-56-16l112 112M56-16l-112 112" stroke="#E8A040" stroke-width="3"/>
           <g transform="translate(160 -10)">
             <path class="k" d="M-10 20h70l-10 80H0z" fill="#C8431F"/>
             <g fill="#FFC83D" stroke="#1F2A44" stroke-width="3">${[-4, 8, 20, 32, 44].map((x, i) => `<rect x="${x}" y="${-20 + (i % 2) * 8}" width="10" height="50" rx="2"/>`).join('')}</g>
             <path class="k" d="M-10 20h70l-4 20H-6z" fill="#C8431F"/>
           </g>
         </g>`,
      )}`,
    props: `
      ${choice(
        2,
        'Caramelos en la caja',
        `<g transform="translate(1050 520)">
           <rect class="k" x="-90" y="-10" width="180" height="120" rx="10" fill="#3B5B8C"/>
           <rect class="k" x="-60" y="10" width="80" height="40" fill="#BFE6F5"/>
           <text x="-20" y="38" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="20" fill="#1F2A44">$2.50</text>
           <path class="k" d="M-60-10c0-60 120-60 120 0z" fill="#E4F4FA" opacity=".9"/>
           ${[[-30, -30, '#E86FA0'], [0, -44, '#FFC83D'], [30, -28, '#17794A'], [-10, -20, '#C8431F'], [20, -14, '#9FD3E8']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><circle class="k-thin" r="11" fill="${c}"/><path class="k-thin" d="M-11 0l-9-7v14zM11 0l9-7v14z" fill="${c}"/></g>`).join('')}
         </g>`,
      )}`,
    fore: `
      <path class="k" d="M160 620h880l60 200H100z" fill="#17794A"/>
      <path class="k" d="M200 640h800l40 160H160z" fill="#1F9A5E"/>
      <ellipse class="k" cx="460" cy="700" rx="90" ry="30" fill="#FFFFFF"/>
      <rect class="k" x="700" y="660" width="60" height="80" rx="8" fill="#E4F4FA"/>
      <path d="M706 690h48v44h-48z" fill="#9FD3E8"/>
      <path class="k" d="M600 690l50 10M620 680l10 50" fill="none" stroke="#C9CED8" stroke-width="7"/>
      ${hand(200, 790, 24, 'grip', false)}
      ${hand(1000, 790, -24, 'grip', true)}`,
  });
