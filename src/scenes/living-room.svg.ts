import { choice, hand, person, scene, windowFrame, type SceneRender } from './kit';

/** Stop 11 · on the couch with a laptop: a friend request from a stranger who wants your password. */
export const livingRoom: SceneRender = () =>
  scene('living-room', 'La sala: en tu portátil, un desconocido te hace una solicitud de amistad y te pide la contraseña; tu mamá lee en el sillón.', {
    back: `
      <rect width="1200" height="800" fill="#D7E4D0"/>
      <g fill="#C9D9C0">${Array.from({ length: 12 }, (_, i) => `<circle cx="${i * 110 + 40}" cy="${(i % 2) * 120 + 80}" r="18"/><circle cx="${i * 110 + 95}" cy="${(i % 2) * 120 + 200}" r="18"/>`).join('')}</g>
      ${windowFrame(820, 90, 240, 210, '#FFD9A0', `<circle cx="900" cy="250" r="44" fill="#FFC83D" stroke="#1F2A44" stroke-width="4"/><path d="M820 270c60-20 140-10 240-20v60H820z" fill="#7FB08A" stroke="#1F2A44" stroke-width="4"/>`, '#F28C28')}
      <g transform="translate(470 90)">
        <rect class="k" width="200" height="140" fill="#FFFAF0"/>
        <rect class="k" x="14" y="14" width="172" height="112" fill="#9FD3E8"/>
        <path d="M14 126l60-60 40 40 30-26 42 46z" fill="#17794A"/>
        <circle cx="150" cy="44" r="14" fill="#FFC83D"/>
      </g>
      ${choice(
        0,
        'Tu mamá en el sillón',
        `<g transform="translate(220 470)">
           <path class="k" d="M-110 0v-120c0-30 20-50 50-50h120c30 0 50 20 50 50V0z" fill="#C8431F"/>
           ${person(0, -20, 0.8, '#3B5B8C', '#2A1D15', { skin: '#C98B62', extra: '<rect class="k" x="-40" y="-70" width="80" height="54" rx="4" fill="#FFC83D"/>' })}
           <rect class="k" x="-130" y="-60" width="260" height="70" rx="24" fill="#A3361A"/>
         </g>`,
      )}`,
    mid: `
      <rect y="470" width="1200" height="330" fill="#B98A5E"/>
      <path class="k" d="M0 470h1200" fill="none"/>
      <ellipse cx="640" cy="560" rx="360" ry="50" fill="#E8B55E" stroke="#1F2A44" stroke-width="4"/>
      <ellipse cx="640" cy="560" rx="300" ry="34" fill="none" stroke="#C8431F" stroke-width="4" stroke-dasharray="14 10"/>
      <g transform="translate(1060 420)">
        <path class="k" d="M-30 0h60l-10 80h-40z" fill="#C8431F"/>
        <path class="k amb-leaf" d="M0 0c-40-30-30-80 0-110 30 30 40 80 0 110z" fill="#3E9B5F" style="transform-origin:0px 0px"/>
      </g>`,
    props: `
      <path class="k" d="M-20 620c200-30 1040-30 1240 0v220H-20z" fill="#3B5B8C"/>
      <path d="M0 660c300-20 900-20 1200 0" stroke="#2E4870" stroke-width="6" fill="none"/>
      <g transform="translate(600 380)">
        <path class="k" d="M-300 340l40-320h520l40 320z" fill="#1F2A44"/>
        <rect x="-246" y="40" width="492" height="270" rx="6" fill="#FFFAF0"/>
        <rect x="-246" y="40" width="492" height="36" fill="#3B5B8C"/>
        <text x="-226" y="66" font-family="Fredoka" font-weight="700" font-size="20" fill="#FFFAF0">Mi red social</text>
        <circle class="k" cx="-180" cy="140" r="40" fill="#C9CED8"/>
        <text x="-180" y="154" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="40" fill="#1F2A44">?</text>
        <text x="-120" y="122" font-family="Fredoka" font-weight="700" font-size="20" fill="#1F2A44">Solicitud de amistad</text>
        <text x="-120" y="148" font-family="Nunito" font-weight="800" font-size="16" fill="#4A5571">de: Desconocido_123</text>
        <rect class="k-thin" x="-120" y="162" width="340" height="40" rx="10" fill="#FFE0EA"/>
        <text x="-108" y="188" font-family="Nunito" font-weight="800" font-size="15" fill="#C8431F">¡Tengo un regalo! Dame tu contraseña.</text>
        ${choice(
          1,
          'El botón Aceptar',
          `<g transform="translate(-200 236)">
             <rect class="k amb-pulse" width="180" height="50" rx="25" fill="#17794A"/>
             <text x="90" y="33" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="22" fill="#FFFAF0">Aceptar</text>
           </g>`,
        )}
        ${choice(
          0,
          'El botón Bloquear',
          `<g transform="translate(20 236)">
             <rect class="k" width="180" height="50" rx="25" fill="#C8431F"/>
             <text x="90" y="33" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="22" fill="#FFFAF0">Bloquear</text>
           </g>`,
        )}
      </g>
      ${choice(
        2,
        'La nota con tu contraseña',
        `<g transform="translate(1000 640) rotate(8)">
           <rect class="k" x="-80" y="-70" width="160" height="140" fill="#FFE08A"/>
           <text x="0" y="-26" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="20" fill="#1F2A44">contraseña:</text>
           <text x="0" y="16" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="30" fill="#C8431F">••••••</text>
         </g>`,
      )}`,
    fore: `
      ${hand(330, 840, 30, 'flat')}
      ${hand(870, 840, -30, 'flat', true)}`,
  });
