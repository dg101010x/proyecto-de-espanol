import { choice, hand, person, scene, tree, type SceneRender } from './kit';

/** Stop 8 · golden afternoon in the park; soccer ball at your feet, couch through the window behind. */
export const park: SceneRender = () =>
  scene('park', 'El parque: tus amigos te llaman para jugar al fútbol; detrás, por la ventana, ves el sofá y la tele.', {
    back: `
      <rect width="1200" height="800" fill="#FFD9A0"/>
      <circle class="k amb-float" cx="900" cy="160" r="70" fill="#FFC83D"/>
      <path d="M0 330c200-60 400-40 600-10s400 20 600-20v120H0z" fill="#7FB08A" class="k"/>
      ${tree(260, 360, 0.7)}${tree(760, 350, 0.55, '#58A96F')}${tree(1080, 370, 0.75, '#3E9B5F')}
      <g transform="translate(560 240)">
        <path class="k" d="M0 100V0h170v100" fill="none" stroke="#FFFAF0" stroke-width="10"/>
        <g stroke="#FFFAF0" stroke-width="2" opacity=".8">${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 21} 4v96"/>`).join('')}${Array.from({ length: 4 }, (_, i) => `<path d="M0 ${i * 25 + 4}h170"/>`).join('')}</g>
      </g>`,
    mid: `
      <path d="M0 400h1200v400H0z" fill="#8CC66E"/>
      <g fill="#7AB85C">${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 160} 400h80l60 400h-80z"/>`).join('')}</g>
      <path d="M0 520q600 -40 1200 0" stroke="#FFFAF0" stroke-width="8" fill="none"/>
      ${choice(
        0,
        'Tus amigos con el balón',
        `${person(560, 470, 0.6, '#C8431F', '#1F2A44', { wave: true, skin: '#C98B62' })}
         ${person(700, 480, 0.62, '#3B5B8C', '#8A5A3B', { wave: true, skin: '#E0AC7E' })}
         ${person(830, 470, 0.58, '#FFC83D', '#2A1D15', { skin: '#8D5A3B' })}
         <text x="650" y="330" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="30" fill="#1F2A44" class="amb-pulse">¡Ven a jugar!</text>`,
      )}
      <g class="amb-leaf" style="transform-origin:600px 0px">
        <path d="M200 200q10-10 20 0-10 10-20 0z" fill="#F28C28"/>
        <path d="M980 260q10-10 20 0-10 10-20 0z" fill="#C8431F"/>
        <path d="M480 140q10-10 20 0-10 10-20 0z" fill="#FFC83D"/>
      </g>`,
    props: `
      ${choice(
        1,
        'Las redes sociales en casa',
        `<g transform="translate(870 440)">
           <rect class="k" x="0" y="0" width="200" height="150" fill="#FFFAF0"/>
           <rect class="k" x="10" y="10" width="180" height="130" fill="#3B5B8C"/>
           <rect class="k" x="40" y="30" width="110" height="64" rx="6" fill="#1F2A44"/>
           <rect class="amb-glow" x="48" y="38" width="94" height="48" fill="#9FD3E8"/>
           <path class="k" d="M30 124c0-20 140-20 140 0v16H30z" fill="#C8431F"/>
           <path class="k" d="M100 0v140M0 75h200" fill="none" stroke-width="6"/>
         </g>`,
      )}
      ${choice(
        2,
        'El sofá',
        `<g transform="translate(870 440)"><path class="k" d="M36 104h128v24H36z" fill="#A3361A"/></g>`,
      )}
      <g transform="translate(150 600)">
        <rect class="k" x="0" y="0" width="70" height="90" rx="12" fill="#9FD3E8"/>
        <rect class="k" x="16" y="-16" width="38" height="18" rx="4" fill="#17794A"/>
        <path d="M10 40h50" stroke="#FFFAF0" stroke-width="6"/>
      </g>
      <g transform="translate(300 650)">
        <path class="k" d="M0 30c0-30 90-30 90 0v20H0z" fill="#1F2A44"/>
        <path class="k" d="M10 20l70-4" fill="none" stroke="#FFFAF0" stroke-width="4"/>
      </g>`,
    fore: `
      <g transform="translate(600 730)">
        <circle class="k" cx="0" cy="0" r="80" fill="#FFFFFF" stroke-width="5"/>
        <path class="k" d="M0-26l24 18-9 28H-15l-9-28z" fill="#1F2A44"/>
        <path d="M0-26v-54M24-8l52-14M15 20l30 44M-15 20l-30 44M-24-8l-52-14" stroke="#1F2A44" stroke-width="4"/>
      </g>
      <path class="k" d="M300 830c0-50 30-76 80-76s56 26 56 76z" fill="#1F2A44"/>
      <path class="k" d="M900 830c0-50-30-76-80-76s-56 26-56 76z" fill="#1F2A44"/>
      <path d="M326 806h84M790 806h84" stroke="#FFFAF0" stroke-width="5"/>
      ${hand(1040, 800, -16, 'open', true, 0.9)}`,
  });
