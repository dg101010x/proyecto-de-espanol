import { choice, hand, person, phone, scene, wallClock, type SceneRender } from './kit';

/** Stop 9 · PE class: your team on the mats, the bleachers, the heavy weights rack. */
export const gym: SceneRender = () =>
  scene('gym', 'El gimnasio: tu equipo hace abdominales en las colchonetas, hay gradas a la izquierda y pesas muy pesadas a la derecha.', {
    back: `
      <rect width="1200" height="800" fill="#F2DDB4"/>
      <g fill="#E8CC98">${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 100 + 40}" y="0" width="20" height="420"/>`).join('')}</g>
      <g transform="translate(420 40)">
        <rect class="k" width="360" height="80" rx="12" fill="#C8431F"/>
        <text x="180" y="54" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="40" fill="#FFFAF0">¡Equipo!</text>
      </g>
      ${wallClock(140, 90, 44, 1, 30)}
      <g transform="translate(860 150)">
        <rect class="k" x="0" y="0" width="80" height="54" fill="#FFFFFF"/>
        <circle class="k" cx="40" cy="80" r="26" fill="none" stroke="#C8431F" stroke-width="6"/>
        <g stroke="#C8431F" stroke-width="3">${Array.from({ length: 6 }, (_, i) => `<path d="M${18 + i * 9} 80l${i % 2 ? 4 : -4} 30"/>`).join('')}</g>
      </g>
      <g stroke="#FFC83D" stroke-width="10" fill="none" opacity=".6"><path d="M0 300h1200"/></g>
      <g transform="translate(300 170)">
        <rect class="k" width="200" height="120" fill="#FFFAF0"/>
        <text x="90" y="34" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="20" fill="#17794A">Estar en forma</text>
        <g font-family="Nunito" font-weight="800" font-size="16" fill="#1F2A44"><text x="16" y="64">1. estirar</text><text x="16" y="88">2. hacer abdominales</text><text x="16" y="112">3. hidratar</text></g>
      </g>`,
    mid: `
      <rect y="420" width="1200" height="380" fill="#E0A96B"/>
      <path class="k" d="M0 420h1200" fill="none"/>
      <g stroke="#C98B52" stroke-width="4">${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 130} 420l-60 380"/>`).join('')}</g>
      <path d="M200 560q400 -60 800 0" stroke="#FFFAF0" stroke-width="8" fill="none"/>
      ${choice(
        1,
        'Las gradas con tu móvil',
        `<g transform="translate(0 300)">
           <rect class="k" x="0" y="0" width="230" height="40" fill="#3B5B8C"/>
           <rect class="k" x="0" y="40" width="270" height="40" fill="#2E4870"/>
           <rect class="k" x="0" y="80" width="310" height="40" fill="#3B5B8C"/>
           <rect class="k" x="0" y="120" width="350" height="70" fill="#2E4870"/>
           ${phone(180, 90, -12, 0.7)}
         </g>`,
      )}`,
    props: `
      ${choice(
        0,
        'Tu equipo en las colchonetas',
        `<g transform="translate(600 540)">
           <rect class="k" x="-260" y="40" width="520" height="70" rx="12" fill="#17794A"/>
           <path d="M-90 40v70M90 40v70" stroke="#11603A" stroke-width="4"/>
           ${person(-170, 60, 0.6, '#FFC83D', '#1F2A44', { skin: '#C98B62', wave: true })}
           ${person(0, 50, 0.62, '#FFC83D', '#8A5A3B', { skin: '#E0AC7E' })}
           ${person(170, 60, 0.6, '#FFC83D', '#2A1D15', { skin: '#8D5A3B', wave: true })}
           <text x="0" y="-130" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="30" fill="#1F2A44" class="amb-pulse">¡Vamos, tú puedes!</text>
         </g>`,
      )}
      ${choice(
        2,
        'Las pesas muy pesadas',
        `<g transform="translate(1020 560)">
           <rect class="k" x="-110" y="-10" width="220" height="16" rx="6" fill="#1F2A44"/>
           <rect class="k" x="-100" y="6" width="14" height="110" fill="#1F2A44"/><rect class="k" x="86" y="6" width="14" height="110" fill="#1F2A44"/>
           <rect class="k" x="-150" y="-30" width="300" height="12" rx="6" fill="#C9CED8"/>
           <rect class="k" x="-150" y="-70" width="40" height="90" rx="8" fill="#1F2A44"/><rect class="k" x="-106" y="-56" width="26" height="64" rx="6" fill="#3B5B8C"/>
           <rect class="k" x="110" y="-70" width="40" height="90" rx="8" fill="#1F2A44"/><rect class="k" x="80" y="-56" width="26" height="64" rx="6" fill="#3B5B8C"/>
           <text x="0" y="-48" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="28" fill="#C8431F">100 kg</text>
         </g>`,
      )}
      <g transform="translate(160 700)">
        <circle class="k" r="44" fill="#F28C28"/>
        <path d="M-44 0h88M0-44v88M-30-30q30 30 0 60M30-30q-30 30 0 60" stroke="#1F2A44" stroke-width="4" fill="none"/>
      </g>
      <g transform="translate(330 690)">
        <rect class="k" x="0" y="0" width="56" height="86" rx="12" fill="#9FD3E8"/>
        <rect class="k" x="12" y="-14" width="32" height="16" rx="4" fill="#17794A"/>
      </g>`,
    fore: `
      <path class="k" d="M380 830c0-50 30-76 80-76s56 26 56 76z" fill="#FFFAF0"/>
      <path class="k" d="M820 830c0-50-30-76-80-76s-56 26-56 76z" fill="#FFFAF0"/>
      <path d="M406 806h84M710 806h84" stroke="#C8431F" stroke-width="6"/>
      ${hand(250, 800, 24, 'open', false, 0.9)}
      ${hand(950, 800, -24, 'open', true, 0.9)}`,
  });
