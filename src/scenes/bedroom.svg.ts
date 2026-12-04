import { choice, hand, phone, scene, windowFrame, type SceneRender } from './kit';

/** Stop 1 · lying in bed at 7:00, alarm ringing, sunrise through the curtains. */
export const bedroom: SceneRender = () =>
  scene('bedroom', 'Tu cuarto al amanecer: el despertador suena a las 7:00 en la mesita de noche.', {
    back: `
      <rect width="1200" height="800" fill="#F8D9B8"/>
      <path d="M0 0h1200v40H0z" fill="#EFC9A2"/>
      <rect y="560" width="1200" height="240" fill="#D9A877"/>
      <path d="M0 560h1200" class="k" fill="none"/>
      <g stroke="#C49163" stroke-width="3">${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 150} 560l-60 240"/>`).join('')}</g>
      ${choice(
        0,
        'La ventana',
        windowFrame(
          290,
          110,
          280,
          300,
          '#FFD9A0',
          `<rect x="290" y="300" width="280" height="110" fill="#FFB38A"/>
           <rect x="290" y="240" width="280" height="60" fill="#FFC994"/>
           <circle class="amb-float" cx="430" cy="330" r="56" fill="#FFC83D" stroke="#1F2A44" stroke-width="4"/>
           <path d="M290 370c40-30 80-20 120-8s100 10 160-14v62H290z" fill="#7FB08A" stroke="#1F2A44" stroke-width="4"/>
           <path d="M322 170q20-12 40 0M470 190q16-10 32 0" stroke="#1F2A44" stroke-width="3" fill="none"/>`,
          '#C8431F',
        ),
      )}
      <g transform="translate(900 120)">
        <rect class="k" width="160" height="210" fill="#17794A" transform="rotate(3)"/>
        <circle class="k" cx="80" cy="96" r="44" fill="#FFFAF0" transform="rotate(3)"/>
        <path d="M80 60l22 16-8 26H66l-8-26z" fill="#1F2A44" transform="rotate(3)"/>
        <text x="80" y="186" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="34" fill="#FFC83D" transform="rotate(3)">¡GOL!</text>
        <circle cx="80" cy="8" r="6" fill="#C8431F" class="k-thin"/>
      </g>
      <g transform="translate(620 150)">
        <rect class="k" x="0" y="70" width="230" height="16" fill="#8A5A3B"/>
        <rect class="k" x="14" y="10" width="26" height="60" fill="#C8431F"/>
        <rect class="k" x="40" y="20" width="22" height="50" fill="#9FD3E8"/>
        <rect class="k" x="62" y="4" width="28" height="66" fill="#FFC83D"/>
        <rect class="k" x="96" y="26" width="24" height="44" fill="#17794A" transform="rotate(14 108 70)"/>
        <circle class="k" cx="180" cy="46" r="24" fill="#7FB08A"/>
        <rect class="k" x="166" y="50" width="28" height="20" fill="#C8431F"/>
      </g>`,
    mid: `
      <ellipse cx="560" cy="700" rx="200" ry="44" fill="#9FD3E8" class="k"/>
      <ellipse cx="560" cy="700" rx="150" ry="30" fill="none" stroke="#FFFAF0" stroke-width="6" stroke-dasharray="14 12"/>
      <g transform="translate(480 660)">
        <path class="k" d="M0 30c0-20 14-30 40-30s36 14 36 30z" fill="#FFC83D"/>
        <path class="k" d="M84 40c0-20 14-30 40-30s36 14 36 30z" fill="#FFC83D"/>
        <circle cx="38" cy="10" r="7" fill="#C8431F"/><circle cx="122" cy="20" r="7" fill="#C8431F"/>
      </g>
      <g transform="translate(940 520)">
        <path class="k" d="M10 40c0-34 24-50 70-50s70 16 70 50v130H10z" fill="#3B5B8C"/>
        <rect class="k" x="34" y="70" width="92" height="64" rx="12" fill="#2E4870"/>
        <path class="k" d="M34 92h92" fill="none"/>
        <path class="k" d="M56 -8c0-24 48-24 48 0" fill="none" stroke-width="8"/>
        <circle cx="80" cy="110" r="6" fill="#FFC83D"/>
      </g>
      <g transform="translate(600 450)">
        <rect class="k" x="0" y="0" width="290" height="240" rx="8" fill="#B87A4B"/>
        <rect class="k" x="-14" y="-16" width="318" height="26" rx="8" fill="#8A5A3B"/>
        <rect class="k" x="22" y="40" width="246" height="80" rx="8" fill="#C98B5C"/>
        <rect class="k" x="22" y="136" width="246" height="80" rx="8" fill="#C98B5C"/>
        <circle class="k" cx="145" cy="80" r="9" fill="#FFC83D"/><circle class="k" cx="145" cy="176" r="9" fill="#FFC83D"/>
      </g>`,
    props: `
      <g transform="translate(650 330)">
        <path class="k" d="M10 0h60l20 70H-10z" fill="#FFE08A"/>
        <rect class="k" x="32" y="70" width="16" height="44" fill="#1F2A44"/>
        <ellipse class="k" cx="40" cy="120" rx="34" ry="10" fill="#1F2A44"/>
      </g>
      ${choice(
        1,
        'El despertador',
        `<g transform="translate(790 382)">
          <g class="amb-ring">
            <circle class="k" cx="-34" cy="-46" r="18" fill="#FFC83D"/>
            <circle class="k" cx="34" cy="-46" r="18" fill="#FFC83D"/>
            <circle class="k" cx="0" cy="0" r="56" fill="#C8431F" stroke-width="5"/>
            <circle class="k" cx="0" cy="0" r="42" fill="#FFFAF0"/>
            <text x="0" y="12" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="30" fill="#1F2A44">7:00</text>
            <path class="k" d="M-34 50l-12 14M34 50l12 14" fill="none"/>
          </g>
          <g class="amb-pulse" stroke="#C8431F" stroke-width="5" stroke-linecap="round" fill="none">
            <path d="M-86-30q-12 20 0 40M-104-44q-18 34 0 68M86-30q12 20 0 40M104-44q18 34 0 68"/>
          </g>
        </g>`,
      )}
      ${choice(2, 'El celular', phone(880, 392, 10, 0.62))}
`,
    fore: `
      <path class="k" d="M-20 640c160-40 260 10 400-10s280-60 420-20 260 40 420 10v200H-20z" fill="#FFC83D"/>
      <path d="M40 700c140-30 240 6 360-10s260-50 400-16" stroke="#F28C28" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="2 34"/>
      <path class="k" d="M-30 520c80-30 180-20 230 40s20 160-60 200H-30z" fill="#FFFAF0"/>
      <path d="M30 580q60-10 110 20" stroke="#E7D8B8" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${hand(760, 760, -18, 'open')}`,
  });
