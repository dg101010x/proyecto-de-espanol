import { choice, hand, person, scene, tree, type SceneRender } from './kit';

const bike = (s: number) => `
  <g transform="scale(${s})">
    <circle class="k" cx="-50" cy="0" r="34" fill="none" stroke-width="6"/>
    <circle class="k" cx="50" cy="0" r="34" fill="none" stroke-width="6"/>
    <path class="k" d="M-50 0l34-46h56L50 0M-16-46L0 0l40-46M-4-62h-24M40-46l-6-24h18" fill="none" stroke="#C8431F" stroke-width="7"/>
  </g>`;

/** Stop 4 · stepping out the front door onto a sunny street, hands on the handlebars. */
export const street: SceneRender = () =>
  scene('street', 'La calle: tu amigo te saluda en bicicleta y el coche está en la entrada.', {
    back: `
      <rect width="1200" height="800" fill="#BFE6F5"/>
      <circle class="k amb-float" cx="980" cy="110" r="54" fill="#FFC83D"/>
      <g class="amb-drift" fill="#FFFAF0">
        <path class="k" d="M300 120c0-26 40-34 52-12 10-20 52-16 52 10 22 0 22 30 0 30H300c-20 0-20-28 0-28z"/>
        <path class="k" d="M640 70c0-20 30-26 40-10 8-16 40-12 40 8 16 0 16 22 0 22h-80c-14 0-14-20 0-20z"/>
      </g>
      <g transform="translate(0 200)">
        <path class="k" d="M150 180V80l90-60 90 60v100z" fill="#F28C28"/>
        <rect class="k" x="215" y="110" width="50" height="70" fill="#FFFAF0"/>
        <path class="k" d="M380 180V60l110-70 110 70v120z" fill="#9FD3E8"/>
        <rect class="k" x="420" y="90" width="44" height="40" fill="#FFE08A"/><rect class="k" x="510" y="90" width="44" height="40" fill="#FFE08A"/>
        <path class="k" d="M820 180V90l80-50 80 50v90z" fill="#FFC83D"/>
        <rect class="k" x="875" y="110" width="50" height="70" fill="#C8431F"/>
        <path class="k" d="M640 180V100h150v80z" fill="#C8431F"/>
        <path class="k" d="M630 100l85-50 85 50z" fill="#1F2A44"/>
        <rect class="k" x="680" y="120" width="70" height="40" fill="#FFFAF0"/>
        <text x="715" y="146" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="16" fill="#1F2A44">ESCUELA</text>
      </g>
      ${tree(120, 400, 0.7)}${tree(1060, 400, 0.8, '#58A96F')}${tree(610, 390, 0.45)}`,
    mid: `
      <path d="M0 380h1200v420H0z" fill="#9CCB7F"/>
      <path class="k" d="M440 380h320l340 420H100z" fill="#8F96A8"/>
      <path d="M600 400v40M600 470v60M600 570v80M600 690v110" stroke="#FFFAF0" stroke-width="10"/>
      <path class="k" d="M380 380h60L100 800H-20z" fill="#E9DFCB"/>
      <path class="k" d="M760 380h60l400 420h-120z" fill="#E9DFCB"/>
      <g stroke="#1F2A44" stroke-width="3" fill="#FFFAF0">
        ${Array.from({ length: 8 }, (_, i) => `<rect x="${830 + i * 40}" y="${390 + i * 6}" width="14" height="${40 + i * 6}"/>`).join('')}
      </g>
      <g transform="translate(260 470)">
        <rect class="k" x="-6" y="0" width="12" height="60" fill="#8A5A3B"/>
        <path class="k" d="M-30-40h50c10 0 16 8 16 20v20h-66z" fill="#3B5B8C"/>
        <rect class="k" x="30" y="-50" width="6" height="26" fill="#C8431F"/>
      </g>
      ${choice(
        0,
        'Tu amigo en bicicleta',
        `<g transform="translate(690 470)">
           ${bike(0.7)}
           ${person(0, -36, 0.55, '#17794A', '#3B2A20', { wave: true, skin: '#8D5A3B' })}
         </g>`,
      )}
      ${choice(
        1,
        'El coche',
        `<g transform="translate(960 560)">
           <path class="k" d="M-150 30c0-30 20-44 50-50l40-50h140l50 50c30 4 50 20 50 50v40h-330z" fill="#3B5B8C"/>
           <path class="k" d="M-50-58h50v42h-80zM16-58h56l34 42H16z" fill="#BFE6F5"/>
           <circle class="k" cx="-80" cy="70" r="34" fill="#1F2A44"/><circle cx="-80" cy="70" r="12" fill="#C9CED8"/>
           <circle class="k" cx="110" cy="70" r="34" fill="#1F2A44"/><circle cx="110" cy="70" r="12" fill="#C9CED8"/>
           <rect class="k" x="160" y="20" width="22" height="14" fill="#FFC83D"/>
         </g>`,
      )}`,
    props: `
      <g class="amb-float">
        <path d="M480 540q20-10 40 0" stroke="#1F2A44" stroke-width="3" fill="none"/>
        <path d="M520 520q14-8 28 0" stroke="#1F2A44" stroke-width="3" fill="none"/>
      </g>
      ${choice(
        2,
        'La puerta de tu casa',
        `<path class="k" d="M-20-20h120v840H-20z" fill="#FFFAF0"/>
         <path class="k" d="M100-20h40v840h-40z" fill="#E9DFCB"/>
         <path class="k" d="M1100-20h120v840h-120z" fill="#FFFAF0"/>
         <path class="k" d="M1060-20h40v840h-40z" fill="#E9DFCB"/>
         <path class="k" d="M-20-20h1240v40H-20z" fill="#FFFAF0"/>
         <path class="k" d="M140 20h130l-40 760H140z" fill="#C8431F"/>
         <circle class="k" cx="240" cy="420" r="12" fill="#FFC83D"/>`,
      )}`,
    fore: `
      <circle class="k" cx="600" cy="880" r="150" fill="none" stroke-width="20"/>
      <circle cx="600" cy="880" r="150" fill="none" stroke="#1F2A44" stroke-width="12"/>
      <path class="k" d="M600 780v-60" stroke-width="22" fill="none"/>
      <path d="M600 780v-60" stroke="#C8431F" stroke-width="14"/>
      <path class="k" d="M280 690c120 30 520 30 640 0" fill="none" stroke-width="26"/>
      <path d="M280 690c120 30 520 30 640 0" fill="none" stroke="#C9CED8" stroke-width="18" stroke-linecap="round"/>
      <rect class="k" x="560" y="690" width="80" height="44" rx="10" fill="#C8431F"/>
      <circle class="k" cx="700" cy="696" r="18" fill="#FFC83D"/>
      ${hand(300, 790, -8, 'grip', false, 0.95)}
      ${hand(900, 790, 8, 'grip', true, 0.95)}`,
  });
