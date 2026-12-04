import { choice, hand, phone, scene, windowFrame, type SceneRender } from './kit';

/** Stop 11 · 10:00 p.m.; lamp glow, headphones, a phone full of notifications. */
export const bedroomNight: SceneRender = () =>
  scene('bedroom-night', 'Tu cuarto de noche: la lámpara está encendida, el reloj dice 10:00 y tu celular tiene notificaciones.', {
    back: `
      <rect width="1200" height="800" fill="#2E3E63"/>
      <path d="M0 0h1200v40H0z" fill="#26355A"/>
      <rect y="560" width="1200" height="240" fill="#3B4A6E"/>
      <path class="k" d="M0 560h1200" fill="none"/>
      ${windowFrame(
        290,
        110,
        280,
        300,
        '#16203A',
        `<circle class="amb-glow" cx="480" cy="190" r="40" fill="#FFF4DC" stroke="#1F2A44" stroke-width="4"/>
         <circle cx="466" cy="180" r="40" fill="#16203A"/>
         <g fill="#FFE08A">${[[330, 160], [380, 230], [420, 140], [520, 300], [340, 330], [450, 280]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5"/>`).join('')}</g>
         <path d="M290 360c60-20 120-10 180 0s80 0 100-10v60H290z" fill="#1F2A44"/>`,
        '#3B5B8C',
      )}
      <g transform="translate(900 120)" opacity=".85">
        <rect class="k" width="160" height="210" fill="#11603A" transform="rotate(3)"/>
        <circle class="k" cx="80" cy="96" r="44" fill="#C9CED8" transform="rotate(3)"/>
        <text x="80" y="186" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="34" fill="#E0A92A" transform="rotate(3)">¡GOL!</text>
      </g>
      <g transform="translate(620 150)">
        <rect class="k" x="0" y="70" width="230" height="16" fill="#5E4330"/>
        <rect class="k" x="14" y="10" width="26" height="60" fill="#8F3A22"/>
        <rect class="k" x="40" y="20" width="22" height="50" fill="#6E9AB0"/>
        <rect class="k" x="62" y="4" width="28" height="66" fill="#B89130"/>
        <g transform="translate(150 20)"><text font-family="Fredoka" font-size="40" fill="#9FD3E8" class="amb-float">♪</text></g>
      </g>`,
    mid: `
      <ellipse cx="560" cy="700" rx="200" ry="44" fill="#6E9AB0" class="k"/>
      <g transform="translate(600 450)">
        <rect class="k" x="0" y="0" width="290" height="240" rx="8" fill="#7A5236"/>
        <rect class="k" x="-14" y="-16" width="318" height="26" rx="8" fill="#5E4330"/>
        <rect class="k" x="22" y="40" width="246" height="80" rx="8" fill="#8A5E40"/>
        <rect class="k" x="22" y="136" width="246" height="80" rx="8" fill="#8A5E40"/>
      </g>
      <g transform="translate(940 560)">
        <path class="k" d="M10 40c0-34 24-50 70-50s70 16 70 50v130H10z" fill="#2E4870"/>
        <rect class="k" x="34" y="70" width="92" height="64" rx="12" fill="#26355A"/>
      </g>
      <radialGradient id="lampglow"><stop offset="0" stop-color="#FFE08A" stop-opacity=".55"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient>
      <circle cx="690" cy="370" r="260" fill="url(#lampglow)" class="amb-glow"/>`,
    props: `
      <g transform="translate(650 330)">
        <path class="k" d="M10 0h60l20 70H-10z" fill="#FFE08A"/>
        <rect class="k" x="32" y="70" width="16" height="44" fill="#1F2A44"/>
        <ellipse class="k" cx="40" cy="120" rx="34" ry="10" fill="#1F2A44"/>
      </g>
      <g transform="translate(800 382)">
        <rect class="k" x="-70" y="-40" width="140" height="80" rx="16" fill="#1F2A44"/>
        <text x="0" y="16" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="44" fill="#FF6B4A">10:00</text>
      </g>
      ${choice(
        0,
        'Los audífonos para música tranquila',
        `<g transform="translate(740 470)">
           <path class="k" d="M-50 -10c0-56 100-56 100 0" fill="none" stroke-width="10"/>
           <rect class="k" x="-66" y="-20" width="30" height="44" rx="12" fill="#C8431F"/>
           <rect class="k" x="36" y="-20" width="30" height="44" rx="12" fill="#C8431F"/>
         </g>`,
      )}
      ${choice(
        2,
        'Una taza de café',
        `<g transform="translate(870 418)">
           <path class="k" d="M0 0h50l-6 40H6z" fill="#FFFAF0"/><path class="k" d="M48 8c18 0 18 22 0 22" fill="none"/>
           <g class="amb-steam" stroke="#C9CED8" stroke-width="4" fill="none"><path d="M16-8q-8-12 0-24"/><path d="M32-8q-8-12 0-24"/></g>
         </g>`,
      )}`,
    fore: `
      <path class="k" d="M-20 640c160-40 260 10 400-10s280-60 420-20 260 40 420 10v200H-20z" fill="#3B5B8C"/>
      <path d="M40 700c140-30 240 6 360-10s260-50 400-16" stroke="#9FD3E8" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="2 34"/>
      <path class="k" d="M-30 520c80-30 180-20 230 40s20 160-60 200H-30z" fill="#E6E9EF"/>
      ${choice(
        1,
        'Series en el celular',
        `<g>${hand(820, 860, -8, 'grip', true)}${phone(820, 690, -4, 1.4, '#2E3E63', true, '<g font-family="Nunito" font-weight="800" font-size="9" fill="#1F2A44"><text x="-18" y="-34">+12</text><text x="-18" y="-16">Ep. 3</text></g><circle cx="24" cy="-58" r="9" fill="#C8431F" stroke="#1F2A44" stroke-width="2"/>')}</g>`,
      )}`,
  });
