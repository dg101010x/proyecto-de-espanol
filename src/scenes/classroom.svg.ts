import { choice, hand, person, scene, wallClock, type SceneRender } from './kit';

/** Stop 5 · at your desk; the whiteboard announces tomorrow's test. */
export const classroom: SceneRender = () =>
  scene('classroom', 'La clase: en la pizarra dice ¡Examen mañana! y tienes tu cuaderno en el pupitre.', {
    back: `
      <rect width="1200" height="800" fill="#E3EEDB"/>
      <rect y="420" width="1200" height="380" fill="#C9B48E"/>
      <path class="k" d="M0 420h1200" fill="none"/>
      ${choice(
        0,
        'La profesora',
        `<rect class="k" x="300" y="70" width="560" height="250" rx="10" fill="#FFFFFF" stroke-width="6"/>
         <rect class="k" x="300" y="320" width="560" height="14" fill="#C9CED8"/>
         <text x="580" y="150" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="54" fill="#C8431F">¡Examen mañana!</text>
         <text x="580" y="204" text-anchor="middle" font-family="Fredoka" font-weight="500" font-size="28" fill="#1F2A44">Unidades 1, 2 y 3</text>
         <path d="M380 240q80 20 160 0t160 0" stroke="#17794A" stroke-width="5" fill="none"/>
         <text x="580" y="290" text-anchor="middle" font-family="Fredoka" font-weight="500" font-size="22" fill="#3B5B8C">Horas de ayuda: 3:00 p. m.</text>
         ${person(930, 420, 0.9, '#C8431F', '#5A3825', { skin: '#E0AC7E', extra: '<rect class="k" x="40" y="-70" width="40" height="54" fill="#FFFAF0"/>' })}`,
      )}
      ${wallClock(1080, 110, 46, 10, 0)}
      <g transform="translate(140 300)">
        <rect class="k" x="-10" y="-80" width="120" height="80" fill="#FFFAF0"/>
        <rect x="-10" y="-80" width="40" height="80" fill="#17794A"/><rect x="70" y="-80" width="40" height="80" fill="#C8431F"/>
        <rect class="k" x="-10" y="-80" width="120" height="80" fill="none"/>
        <text x="50" y="22" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="18" fill="#1F2A44">México</text>
      </g>
      <g transform="translate(900 60)">
        <rect class="k" width="110" height="80" fill="#FFE08A"/>
        <text x="55" y="34" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="16" fill="#1F2A44">ser · estar</text>
        <text x="55" y="58" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="16" fill="#1F2A44">ir · tener</text>
      </g>`,
    mid: `
      <g fill="#B87A4B">
        <rect class="k" x="220" y="470" width="240" height="30"/>
        <rect class="k" x="740" y="470" width="240" height="30"/>
      </g>
      ${person(340, 520, 0.9, '#3B5B8C', '#2A1D15', { back: true })}
      ${person(860, 520, 0.9, '#FFC83D', '#C98B5C', { back: true })}
      ${person(600, 470, 0.7, '#17794A', '#1F2A44', { back: true })}
      <g transform="translate(600 470)"><path class="k" d="M-40-110q40-24 80 0" fill="none" stroke="#FFC83D" stroke-width="8"/></g>`,
    props: `
      <path class="k" d="M-20 560h1240l40 260H-60z" fill="#D9A877"/>
      <path d="M0 590h1200" stroke="#C49163" stroke-width="6"/>
      <g transform="translate(330 610) rotate(-4)">
        <rect class="k" x="0" y="0" width="520" height="210" rx="8" fill="#FFFFFF"/>
        <path class="k" d="M260 0v210" fill="none"/>
        <g stroke="#9FD3E8" stroke-width="3">${Array.from({ length: 6 }, (_, i) => `<path d="M20 ${40 + i * 28}h220M280 ${40 + i * 28}h220"/>`).join('')}</g>
        <path d="M30 30h60" stroke="#C8431F" stroke-width="4"/>
        <text x="30" y="64" font-family="Nunito" font-weight="700" font-size="20" fill="#1F2A44">yo estudio</text>
        <text x="30" y="92" font-family="Nunito" font-weight="700" font-size="20" fill="#1F2A44">tú estudias</text>
        <text x="30" y="120" font-family="Nunito" font-weight="700" font-size="20" fill="#1F2A44">él estudia</text>
        <text x="290" y="64" font-family="Nunito" font-weight="700" font-size="20" fill="#17794A">✓ lunes: 20 min</text>
        <text x="290" y="92" font-family="Nunito" font-weight="700" font-size="20" fill="#17794A">✓ martes: 20 min</text>
      </g>
      <g transform="translate(140 600) rotate(-10)">
        <rect class="k" width="140" height="180" rx="6" fill="#17794A"/>
        <rect class="k" x="14" y="20" width="112" height="40" fill="#FFFAF0"/>
        <text x="70" y="47" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="20" fill="#17794A">Español</text>
      </g>
      ${choice(
        1,
        'Bebida energética para estudiar toda la noche',
        `<g transform="translate(940 560)">
           <rect class="k" x="0" y="0" width="60" height="110" rx="10" fill="#1F2A44"/>
           <path d="M8 30l20 20-12 6 26 26" stroke="#FFC83D" stroke-width="6" fill="none" stroke-linejoin="round"/>
           <ellipse class="k" cx="30" cy="0" rx="30" ry="8" fill="#C9CED8"/>
         </g>`,
      )}
      ${choice(
        2,
        'Un trébol de la suerte',
        `<g transform="translate(1040 640) rotate(12)">
           <path class="k" d="M0 60V10" stroke="#17794A" stroke-width="6" fill="none"/>
           <circle class="k" cx="-14" cy="-4" r="16" fill="#58A96F"/><circle class="k" cx="14" cy="-4" r="16" fill="#58A96F"/>
           <circle class="k" cx="-14" cy="-30" r="16" fill="#58A96F"/><circle class="k" cx="14" cy="-30" r="16" fill="#58A96F"/>
         </g>`,
      )}
      <g transform="translate(860 700) rotate(20)">
        <rect class="k" width="60" height="26" rx="6" fill="#E86FA0"/><rect class="k" x="40" width="20" height="26" rx="4" fill="#C9CED8"/>
      </g>`,
    fore: `${hand(760, 860, -30, 'pencil', true)}`,
  });
