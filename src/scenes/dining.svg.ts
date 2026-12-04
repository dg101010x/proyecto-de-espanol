import { choice, hand, person, phone, scene, windowFrame, type SceneRender } from './kit';

/** Stop 10 · dinner with the family; phone face down, controller on the couch behind. */
export const dining: SceneRender = () =>
  scene('dining', 'La cena: tu familia se pasa un plato en la mesa; el control de videojuegos está en el sofá.', {
    back: `
      <rect width="1200" height="800" fill="#F6C99A"/>
      <g fill="#EDB984">${Array.from({ length: 13 }, (_, i) => `<rect x="${i * 100}" y="0" width="12" height="480"/>`).join('')}</g>
      ${windowFrame(820, 80, 220, 200, '#3B5B8C', `<circle cx="990" cy="140" r="26" fill="#FFE08A" stroke="#1F2A44" stroke-width="4"/><g fill="#FFE08A"><circle cx="860" cy="120" r="3"/><circle cx="910" cy="200" r="3"/><circle cx="1010" cy="240" r="2.5"/></g>`, '#C8431F')}
      <g transform="translate(330 80)">
        <rect class="k" width="150" height="110" fill="#FFFAF0"/>
        <rect class="k" x="12" y="12" width="126" height="86" fill="#9FD3E8"/>
        <circle cx="50" cy="60" r="16" fill="#C98B62"/><circle cx="80" cy="54" r="16" fill="#E0AC7E"/><circle cx="108" cy="62" r="14" fill="#8D5A3B"/>
        <path d="M12 98c30-20 96-20 126 0" fill="#17794A"/>
      </g>
      <path class="k" d="M600 0v60" fill="none"/>
      <path class="k amb-glow" d="M540 60h120l40 70H500z" fill="#FFC83D"/>
      <path d="M500 130l-120 260h440L700 130z" fill="#FFE08A" opacity=".35"/>
      ${choice(
        2,
        'El control de videojuegos en el sofá',
        `<g transform="translate(60 360)">
           <path class="k" d="M0 120V40c0-24 20-40 50-40h160c30 0 50 16 50 40v80z" fill="#3B5B8C"/>
           <rect class="k" x="-20" y="80" width="300" height="60" rx="20" fill="#2E4870"/>
           <g transform="translate(150 70) rotate(-8)">
             <path class="k" d="M-50 0c0-18 14-24 30-24h40c16 0 30 6 30 24 0 20-8 30-20 30-10 0-14-10-20-10h-20c-6 0-10 10-20 10-12 0-20-10-20-30z" fill="#1F2A44"/>
             <circle cx="22" cy="-6" r="5" fill="#C8431F"/><circle cx="34" cy="4" r="5" fill="#FFC83D"/>
             <path d="M-30-6v14M-37 1h14" stroke="#FFFAF0" stroke-width="4"/>
           </g>
         </g>`,
      )}`,
    mid: `
      ${choice(
        0,
        'Tu familia en la mesa',
        `${person(390, 520, 0.85, '#17794A', '#1F2A44', { skin: '#C98B62' })}
         ${person(600, 480, 0.75, '#C8431F', '#5A3825', { skin: '#E0AC7E' })}
         ${person(810, 520, 0.85, '#FFC83D', '#2A1D15', { skin: '#8D5A3B', wave: true })}
         <g transform="translate(650 430)">
           <ellipse class="k" cx="0" cy="0" rx="70" ry="24" fill="#FFFAF0"/>
           <path class="k" d="M-60 0c0-40 120-40 120 0" fill="#F28C28"/>
           <g class="amb-steam" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round"><path d="M-20-40q-10-16 0-32"/><path d="M14-44q-10-16 0-32"/></g>
         </g>
         <g font-family="Fredoka" font-weight="600" font-size="20" fill="#1F2A44">
           <g transform="translate(400 300)"><rect class="k" x="-60" y="-30" width="140" height="44" rx="20" fill="#FFFAF0"/><text x="10" y="0" text-anchor="middle">¿Y tu día?</text></g>
         </g>`,
      )}`,
    props: `
      <path class="k" d="M-20 520h1240v300H-20z" fill="#8A5A3B"/>
      <path class="k" d="M-20 520h1240v30H-20z" fill="#A36B44"/>
      <path class="k" d="M120 560h960l60 260H60z" fill="#FFFAF0"/>
      <g stroke="#C8431F" stroke-width="6" opacity=".6">${Array.from({ length: 9 }, (_, i) => `<path d="M${180 + i * 110} 560l-${10 + i * 2} 260"/>`).join('')}</g>
      <ellipse class="k" cx="380" cy="600" rx="70" ry="22" fill="#FFFFFF"/>
      <ellipse class="k" cx="820" cy="600" rx="70" ry="22" fill="#FFFFFF"/>
      <path class="k" d="M260 580h20v40h-20zM940 580h20v40h-20z" fill="#E4F4FA"/>
      <g transform="translate(540 590)">
        <path class="k" d="M0 0h40l-6 50H6z" fill="#E4F4FA"/><path d="M4 20h32l-4 26H8z" fill="#C8431F" opacity=".5"/>
      </g>`,
    fore: `
      <ellipse class="k" cx="600" cy="720" rx="170" ry="56" fill="#FFFFFF"/>
      <ellipse cx="600" cy="720" rx="120" ry="34" fill="#F6E6C2"/>
      <path class="k" d="M560 710c10-20 40-26 60-10s20 30-10 34-60-4-50-24z" fill="#C8431F"/>
      <circle class="k" cx="650" cy="706" r="16" fill="#58A96F"/><circle class="k" cx="676" cy="720" r="14" fill="#58A96F"/>
      <path class="k" d="M530 730c20-8 40-4 50 6" fill="none" stroke="#FFC83D" stroke-width="10"/>
      ${choice(1, 'Tu celular boca abajo', phone(900, 700, 70, 0.8, '#1F2A44', false, '<circle cx="0" cy="-40" r="6" fill="#C9CED8"/>'))}
      ${hand(270, 800, 30, 'flat')}`,
  });
