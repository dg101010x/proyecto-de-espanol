import { choice, hand, scene, wallClock, windowFrame, type SceneRender } from './kit';

/** Stop 3 · breakfast from your seat: oatmeal, donuts and soda, or an empty plate. */
export const kitchen: SceneRender = () =>
  scene('kitchen', 'La cocina: en la mesa hay avena con fruta, donas con refresco y un plato vacío.', {
    back: `
      <rect width="1200" height="800" fill="#FBE7B5"/>
      <g fill="#F5D98F">${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 100 + 20}" y="0" width="40" height="420"/>`).join('')}</g>
      ${windowFrame(250, 90, 240, 220, '#BFE6F5', `<circle cx="430" cy="150" r="40" fill="#FFC83D" stroke="#1F2A44" stroke-width="4"/><path d="M250 260c60-30 120-10 240-30v80H250z" fill="#7FB08A" stroke="#1F2A44" stroke-width="4"/>`, '#17794A')}
      <path d="M290 320l-60 200h340l-60-200z" fill="#FFF4C9" opacity=".55"/>
      ${wallClock(600, 110, 48, 7, 30)}
      <g transform="translate(710 70)">
        <rect class="k" width="110" height="130" fill="#FFFAF0"/>
        <rect x="0" y="0" width="110" height="30" fill="#C8431F" class="k"/>
        <text x="55" y="22" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="16" fill="#FFFAF0">DICIEMBRE</text>
        <g fill="#1F2A44">${Array.from({ length: 12 }, (_, i) => `<rect x="${10 + (i % 4) * 25}" y="${42 + Math.floor(i / 4) * 28}" width="14" height="14" rx="3" opacity="${i === 5 ? 1 : 0.25}"/>`).join('')}</g>
      </g>`,
    mid: `
      <rect class="k" x="0" y="400" width="1200" height="40" fill="#FFFAF0"/>
      <rect class="k" x="0" y="440" width="1200" height="120" fill="#17794A"/>
      <g stroke="#11603A" stroke-width="4">${Array.from({ length: 7 }, (_, i) => `<path d="M${i * 180 + 90} 450v100"/>`).join('')}</g>
      <g transform="translate(880 100)">
        <rect class="k" x="0" y="0" width="230" height="460" rx="20" fill="#FFFAF0"/>
        <path class="k" d="M0 160h230" fill="none"/>
        <rect class="k" x="196" y="40" width="12" height="90" rx="6" fill="#C9CED8"/>
        <rect class="k" x="196" y="190" width="12" height="120" rx="6" fill="#C9CED8"/>
        <circle class="k" cx="50" cy="60" r="16" fill="#C8431F"/>
        <rect class="k" x="90" y="40" width="40" height="30" fill="#FFC83D" transform="rotate(-8 110 55)"/>
        <rect class="k" x="40" y="210" width="90" height="110" fill="#FFFFFF" transform="rotate(4 85 265)"/>
        <path d="M54 240h60M54 262h50M54 284h56" stroke="#1F2A44" stroke-width="3" transform="rotate(4 85 265)"/>
        <path class="k" d="M150 220l14 30 30-4-22 22 10 30-28-16-26 16 8-30-22-22 30 4z" fill="#9FD3E8"/>
      </g>
      <g transform="translate(470 330)">
        <rect class="k" width="110" height="74" rx="18" fill="#C9CED8"/>
        <rect class="k" x="18" y="-10" width="30" height="16" fill="#8A5A3B"/>
        <rect class="k" x="58" y="-10" width="30" height="16" fill="#8A5A3B"/>
        <circle cx="90" cy="46" r="6" fill="#C8431F"/>
      </g>
      <g transform="translate(640 300)">
        <path class="k" d="M0 40h120l-14 60H14z" fill="#9FD3E8"/>
        <circle class="k" cx="30" cy="34" r="20" fill="#C8431F"/><circle class="k" cx="64" cy="26" r="22" fill="#FFC83D"/><circle class="k" cx="96" cy="34" r="20" fill="#7FB08A"/>
      </g>
      <path class="k" d="M600 0v40" fill="none"/>
      <path class="k" d="M560 40h80l30 50H530z" fill="#C8431F"/>`,
    props: `
      <path class="k" d="M-20 520h1240v300H-20z" fill="#D9A877"/>
      <path d="M0 560c300 10 900 10 1200 0" stroke="#C49163" stroke-width="6" fill="none"/>
      <rect class="k" x="380" y="600" width="440" height="190" rx="22" fill="#FFFAF0"/>
      <path d="M400 620h400" stroke="#C8431F" stroke-width="8" stroke-dasharray="20 14"/>
      ${choice(
        2,
        'El plato vacío',
        `<ellipse class="k" cx="600" cy="700" rx="120" ry="44" fill="#FFFFFF"/>
         <ellipse cx="600" cy="700" rx="80" ry="26" fill="none" stroke="#C9CED8" stroke-width="4"/>`,
      )}
      ${choice(
        0,
        'Avena con fruta y agua',
        `<g transform="translate(300 540)">
           <g class="amb-steam" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9">
             <path d="M-30-30q-14-20 0-40t0-40"/><path d="M0-40q-14-20 0-40t0-40"/><path d="M30-30q-14-20 0-40t0-40"/>
           </g>
           <ellipse class="k" cx="0" cy="0" rx="90" ry="26" fill="#F6E6C2"/>
           <path class="k" d="M-90 0c0 56 40 80 90 80s90-24 90-80" fill="#9FD3E8"/>
           <circle class="k" cx="-34" cy="-4" r="13" fill="#C8431F"/><circle class="k" cx="-8" cy="-10" r="10" fill="#3B5B8C"/>
           <circle class="k" cx="12" cy="-2" r="10" fill="#3B5B8C"/>
           <path class="k" d="M30-14c20-8 40 0 44 12-20 6-36 4-44-12z" fill="#FFE08A"/>
           <rect class="k" x="40" y="-60" width="14" height="70" rx="6" fill="#C9CED8" transform="rotate(30 47 0)"/>
         </g>
         <g transform="translate(160 470)">
           <path class="k" d="M0 0h60l-8 120H8z" fill="#E4F4FA"/>
           <path d="M4 40h52l-6 76H10z" fill="#9FD3E8" opacity=".8"/>
           <path d="M12 12v90" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
         </g>`,
      )}
      ${choice(
        1,
        'Donas y refresco',
        `<g transform="translate(860 480)">
           <path class="k" d="M0 30h220v100H0z" fill="#FFE0EA"/>
           <path class="k" d="M0 30l30-40h220l-30 40z" fill="#FFC1D3"/>
           <circle class="k" cx="50" cy="60" r="34" fill="#F28C28"/><circle class="k" cx="50" cy="60" r="11" fill="#FFE0EA"/>
           <circle class="k" cx="116" cy="60" r="34" fill="#E86FA0"/><circle class="k" cx="116" cy="60" r="11" fill="#FFE0EA"/>
           <circle class="k" cx="182" cy="60" r="34" fill="#8A5A3B"/><circle class="k" cx="182" cy="60" r="11" fill="#FFE0EA"/>
           <g stroke="#FFFAF0" stroke-width="4" stroke-linecap="round"><path d="M34 46l6 4M60 76l6-3M104 44l4 6M132 72l6 2M170 46l6 4M196 74l4-5"/></g>
           <text x="110" y="120" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="20" fill="#C8431F">DONAS</text>
         </g>
         <g transform="translate(790 450)">
           <rect class="k" x="0" y="0" width="64" height="150" rx="10" fill="#C8431F"/>
           <rect x="0" y="50" width="64" height="44" fill="#FFFAF0" class="k"/>
           <text x="32" y="79" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="16" fill="#C8431F">XL</text>
           <path class="k" d="M40-60l-8 70" fill="none" stroke="#FFC83D" stroke-width="10"/>
           <g class="amb-float" fill="#FFFAF0"><circle cx="18" cy="120" r="4"/><circle cx="44" cy="110" r="3"/><circle cx="30" cy="132" r="3"/></g>
         </g>`,
      )}`,
    fore: `
      ${hand(340, 800, 32, 'flat')}
      ${hand(860, 800, -32, 'flat', true)}`,
  });
