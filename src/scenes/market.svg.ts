import { choice, hand, person, scene, type SceneRender } from './kit';

const fruitCrate = (x: number, label: string, fruit: string) => `
  <g transform="translate(${x} 0)">
    <rect class="k" x="0" y="40" width="150" height="80" fill="#B87A4B"/>
    <path d="M0 70h150M0 96h150" stroke="#8A5A3B" stroke-width="4"/>
    ${fruit}
    <rect class="k" x="25" y="128" width="100" height="32" rx="4" fill="#FFFAF0"/>
    <text x="75" y="150" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="17" fill="#17794A">${label}</text>
  </g>`;

/** Stop 13 · a fruit market at dusk: fresh fruit, a snack rack, a soda cooler. */
export const market: SceneRender = () =>
  scene('market', 'El mercado: hay cajas de guanábana, maracuyá y mango, un estante de papitas y galletas, y una nevera de refrescos.', {
    back: `
      <rect width="1200" height="800" fill="#FFB98A"/>
      <circle class="k amb-float" cx="200" cy="200" r="60" fill="#FFC83D"/>
      <path class="k" d="M0 360c200-40 400-20 600-30s400-10 600-40v110H0z" fill="#C98B62"/>
      <g transform="translate(330 40)">
        <path class="k" d="M-40 120L0 0h540l40 120z" fill="#FFFAF0"/>
        <g fill="#C8431F" stroke="#1F2A44" stroke-width="4">${Array.from({ length: 6 }, (_, i) => `<path d="M${-40 + i * 103.3} 120l${i === 0 ? 40 : 18}-120h${i === 0 ? 51.6 : 51.6}l${i === 5 ? 40 : 18} 120z" opacity="${i % 2 ? 0 : 1}"/>`).join('')}</g>
        <path class="k" d="M-40 120q51 40 103 0t103 0 103 0 103 0 103 0 103 0" fill="#C8431F"/>
        <rect class="k" x="150" y="-40" width="200" height="50" rx="10" fill="#17794A"/>
        <text x="250" y="-6" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="28" fill="#FFFAF0">Mercado</text>
      </g>
      <g stroke="#1F2A44" stroke-width="3">${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 140} 60q70 30 140 0" fill="none"/><circle cx="${i * 140 + 70}" cy="75" r="9" fill="${['#FFC83D', '#9FD3E8', '#E86FA0'][i % 3]}" class="amb-glow"/>`).join('')}</g>`,
    mid: `
      <rect y="400" width="1200" height="400" fill="#D9C7A0"/>
      <path class="k" d="M0 400h1200" fill="none"/>
      ${person(620, 400, 0.7, '#17794A', '#2A1D15', { skin: '#8D5A3B', wave: true, extra: '<path class="k" d="M-44-40h88v30h-88z" fill="#FFFAF0"/>' })}
      ${person(210, 470, 0.6, '#3B5B8C', '#5A3825', { back: true })}
      <rect class="k" x="310" y="390" width="580" height="30" fill="#8A5A3B"/>`,
    props: `
      ${choice(
        0,
        'Las frutas de la cosecha',
        `<g transform="translate(330 410)">
           ${fruitCrate(
             0,
             'guanábana',
             `<g transform="translate(40 40)"><ellipse class="k" cx="0" cy="0" rx="34" ry="26" fill="#58A96F"/><g fill="#1F2A44"><circle cx="-12" cy="-6" r="3"/><circle cx="6" cy="-12" r="3"/><circle cx="14" cy="6" r="3"/><circle cx="-4" cy="8" r="3"/></g></g>
              <g transform="translate(105 44)"><ellipse class="k" cx="0" cy="0" rx="32" ry="24" fill="#7FB08A"/><g fill="#1F2A44"><circle cx="-10" cy="-4" r="3"/><circle cx="8" cy="-10" r="3"/><circle cx="10" cy="8" r="3"/></g></g>`,
           )}
           ${fruitCrate(
             195,
             'maracuyá',
             `<circle class="k" cx="40" cy="44" r="26" fill="#A3365F"/><circle class="k" cx="96" cy="40" r="26" fill="#FFC83D"/><circle class="k" cx="70" cy="22" r="22" fill="#A3365F"/>`,
           )}
           ${fruitCrate(
             390,
             'mango',
             `<path class="k" d="M20 50c0-30 40-40 60-20 10 14 0 40-26 40-20 0-34-6-34-20z" fill="#F28C28"/><path class="k" d="M74 44c0-30 40-40 60-20 10 14 0 40-26 40-20 0-34-6-34-20z" fill="#FFC83D"/><path d="M50 30q10-12 22-8" stroke="#17794A" stroke-width="6" fill="none"/>`,
           )}
         </g>`,
      )}
      ${choice(
        1,
        'Las papitas y galletas',
        `<g transform="translate(110 470)">
           <rect class="k" x="0" y="0" width="200" height="230" fill="#C9CED8"/>
           <path class="k" d="M0 76h200M0 152h200" fill="none"/>
           ${Array.from({ length: 6 }, (_, i) => `<path class="k" d="M${14 + (i % 3) * 62} ${70 + Math.floor(i / 3) * 76}l6-56h40l6 56z" fill="${['#C8431F', '#FFC83D', '#3B5B8C'][i % 3]}"/>`).join('')}
           <g transform="translate(20 166)"><rect class="k" width="160" height="56" rx="8" fill="#8A5A3B"/><text x="80" y="36" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="20" fill="#FFFAF0">GALLETAS</text></g>
         </g>`,
      )}
      ${choice(
        2,
        'La nevera de refrescos',
        `<g transform="translate(895 440) scale(0.93)">
           <rect class="k" x="0" y="0" width="200" height="290" rx="14" fill="#C8431F"/>
           <rect class="k" x="16" y="40" width="168" height="230" rx="6" fill="#9FD3E8"/>
           <text x="100" y="30" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="22" fill="#FFFAF0">REFRESCOS</text>
           ${Array.from({ length: 8 }, (_, i) => `<rect class="k" x="${30 + (i % 4) * 38}" y="${60 + Math.floor(i / 4) * 100}" width="28" height="80" rx="8" fill="${['#C8431F', '#1F2A44', '#F28C28', '#17794A'][i % 4]}"/>`).join('')}
           <g class="amb-float" fill="#FFFAF0"><circle cx="40" cy="250" r="4"/><circle cx="120" cy="240" r="3"/></g>
         </g>`,
      )}`,
    fore: `
      <g transform="translate(600 780)">
        <path class="k" d="M-180-60h360l-30 120h-300z" fill="#E0A96B"/>
        <g stroke="#B87A4B" stroke-width="5">${Array.from({ length: 8 }, (_, i) => `<path d="M${-160 + i * 44}-50l-8 100"/>`).join('')}</g>
        <path class="k" d="M-140-60c0-110 280-110 280 0" fill="none" stroke="#8A5A3B" stroke-width="12"/>
        <text x="0" y="10" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="22" fill="#1F2A44">la canasta</text>
      </g>
      ${hand(450, 820, 12, 'grip')}
      ${hand(750, 820, -12, 'grip', true)}`,
  });
