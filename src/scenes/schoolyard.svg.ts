import { choice, hand, person, phone, scene, tree, type SceneRender } from './kit';

/** Stop 6 · recess: a friend alone on a bench, a group laughing nearby. */
export const schoolyard: SceneRender = () =>
  scene('schoolyard', 'El patio: tu amigo está solo en un banco y un grupo se ríe cerca.', {
    back: `
      <rect width="1200" height="800" fill="#BFE6F5"/>
      <g class="amb-drift" fill="#FFFAF0"><path class="k" d="M760 90c0-24 36-30 48-10 10-18 48-14 48 8 20 0 20 28 0 28h-96c-18 0-18-26 0-26z"/></g>
      <path class="k" d="M200 360V150h800v210z" fill="#E8A87C"/>
      <path class="k" d="M180 150h840l-30-50H210z" fill="#C8431F"/>
      <g fill="#BFE6F5" stroke="#1F2A44" stroke-width="4">${Array.from({ length: 6 }, (_, i) => `<rect x="${250 + i * 125}" y="190" width="70" height="60"/>`).join('')}</g>
      <rect class="k" x="560" y="270" width="80" height="90" fill="#3B5B8C"/>
      <rect class="k" x="520" y="110" width="160" height="34" fill="#FFFAF0"/>
      <text x="600" y="135" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="20" fill="#1F2A44">ESCUELA</text>
      <path class="k" d="M600 100V40" fill="none"/><path class="k amb-sway" d="M600 40h50l-10 14 10 14h-50z" fill="#17794A" style="transform-origin:600px 40px"/>`,
    mid: `
      <rect y="360" width="1200" height="440" fill="#A8D08D"/>
      <path class="k" d="M0 360h1200" fill="none"/>
      <path d="M120 420h960l120 380H0z" fill="#D9C7A0"/>
      <g stroke="#FFFAF0" stroke-width="6" fill="none"><circle cx="880" cy="520" r="70"/><path d="M700 440h360"/></g>
      ${tree(1100, 470, 0.8)}
      ${choice(
        1,
        'El grupo que se ríe',
        `${person(820, 520, 0.6, '#C8431F', '#1F2A44', { skin: '#C98B62' })}
         ${person(900, 515, 0.62, '#FFC83D', '#8A5A3B', { skin: '#E0AC7E' })}
         ${person(980, 522, 0.58, '#3B5B8C', '#2A1D15', { skin: '#8D5A3B' })}
         <g class="amb-pulse" font-family="Fredoka" font-weight="700" font-size="22" fill="#1F2A44">
           <text x="830" y="410">ja</text><text x="920" y="396">ja ja</text><text x="1000" y="418">ja</text>
         </g>`,
      )}`,
    props: `
      ${choice(
        0,
        'Tu amigo solo en el banco',
        `<g transform="translate(430 600)">
           <rect class="k" x="-150" y="-60" width="300" height="24" rx="6" fill="#B87A4B"/>
           <rect class="k" x="-150" y="-110" width="300" height="20" rx="6" fill="#B87A4B"/>
           <rect class="k" x="-130" y="-36" width="16" height="70" fill="#1F2A44"/><rect class="k" x="114" y="-36" width="16" height="70" fill="#1F2A44"/>
           ${person(0, -50, 0.75, '#17794A', '#3B2A20', { sad: true, skin: '#B97A52' })}
           <path class="k" d="M-40 -46h80v20h-80z" fill="#3B5B8C"/>
           <circle cx="0" cy="-196" r="6" fill="#9FD3E8" class="amb-float"/>
         </g>`,
      )}
      <g transform="translate(220 640)">
        <circle class="k" r="30" fill="#FFFAF0"/>
        <path d="M-12-14l12 8 12-8M-26 4l14 4M26 4l-14 4M-8 22l8-12 8 12" stroke="#1F2A44" stroke-width="3" fill="none"/>
      </g>
      <g transform="translate(700 620)">
        <path class="k" d="M0 0h70v90H0z" fill="#3B5B8C"/>
        <path class="k" d="M-6 0h82v14H-6z" fill="#1F2A44"/>
        <path d="M14 30h42" stroke="#FFFAF0" stroke-width="4"/>
      </g>`,
    fore: `
      ${choice(2, 'Tu celular', `<g>${hand(1010, 820, -10, 'grip', true)}${phone(1010, 670, -6, 1.3)}</g>`)}`,
  });
