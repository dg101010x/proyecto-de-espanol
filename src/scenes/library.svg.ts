import { choice, hand, person, scene, wallClock, windowFrame, type SceneRender } from './kit';

/** Stop 5 · at a library computer: a trustworthy site, a flashy ad, someone else's project. */
export const library: SceneRender = () =>
  scene('library', 'La biblioteca: en la pantalla hay un sitio .edu con fuentes, un anuncio publicitario brillante y, al lado, el proyecto de otro estudiante.', {
    back: `
      <rect width="1200" height="800" fill="#EADBC0"/>
      ${windowFrame(70, 90, 180, 220, '#BFE6F5', `<circle cx="210" cy="140" r="30" fill="#FFF4C9" stroke="#1F2A44" stroke-width="4"/>`, '#3B5B8C')}
      ${wallClock(600, 70, 40, 9, 0)}
      <g transform="translate(330 40)">
        <rect class="k" width="200" height="380" fill="#8A5A3B"/>
        ${[0, 1, 2, 3]
          .map(
            (r) =>
              `<rect class="k" x="10" y="${20 + r * 92}" width="180" height="76" fill="#6E4630"/>` +
              Array.from({ length: 7 }, (_, i) => {
                const c = ['#C8431F', '#17794A', '#3B5B8C', '#FFC83D', '#F28C28', '#9FD3E8', '#E86FA0'][(i + r * 2) % 7];
                return `<rect class="k-thin" x="${18 + i * 24}" y="${30 + r * 92 + (i % 3) * 4}" width="20" height="${64 - (i % 3) * 4}" fill="${c}"/>`;
              }).join(''),
          )
          .join('')}
      </g>
      <g transform="translate(680 40)">
        <rect class="k" width="200" height="380" fill="#8A5A3B"/>
        ${[0, 1, 2, 3]
          .map(
            (r) =>
              `<rect class="k" x="10" y="${20 + r * 92}" width="180" height="76" fill="#6E4630"/>` +
              Array.from({ length: 6 }, (_, i) => {
                const c = ['#3B5B8C', '#FFC83D', '#C8431F', '#7FB08A', '#F6E6C2', '#17794A'][(i + r) % 6];
                return `<rect class="k-thin" x="${20 + i * 28}" y="${32 + r * 92 + (i % 2) * 6}" width="22" height="${62 - (i % 2) * 6}" fill="${c}"/>`;
              }).join(''),
          )
          .join('')}
      </g>
      <g transform="translate(930 80)">
        <rect class="k" width="200" height="70" rx="10" fill="#17794A"/>
        <text x="100" y="46" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="30" fill="#FFFAF0">Biblioteca</text>
      </g>
      <g transform="translate(960 190)">
        <rect class="k" width="140" height="170" fill="#FFFAF0"/>
        <text x="70" y="36" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="20" fill="#C8431F">¿Es fiable?</text>
        <g font-family="Nunito" font-weight="800" font-size="16" fill="#1F2A44">
          <text x="14" y="70">✓ el dominio</text><text x="14" y="98">✓ la fecha</text><text x="14" y="126">✓ el autor</text><text x="14" y="154">✓ citar</text>
        </g>
      </g>`,
    mid: `
      <rect y="420" width="1200" height="380" fill="#C9A77C"/>
      <path class="k" d="M0 420h1200" fill="none"/>
      ${person(180, 470, 0.55, '#7FB08A', '#2A1D15', { back: true })}
      ${person(1060, 470, 0.55, '#E86FA0', '#5A3825', { back: true })}
      <path class="k" d="M-20 500h1240v40H-20z" fill="#B87A4B"/>`,
    props: `
      <path class="k" d="M-20 540h1240v300H-20z" fill="#D9A877"/>
      <g transform="translate(300 170)">
        <rect class="k" x="0" y="0" width="600" height="360" rx="18" fill="#1F2A44"/>
        <rect x="20" y="20" width="560" height="300" rx="8" fill="#FFFAF0"/>
        <rect class="k" x="250" y="360" width="100" height="40" fill="#C9CED8"/>
        <rect class="k" x="190" y="396" width="220" height="18" rx="8" fill="#C9CED8"/>
        <rect x="20" y="20" width="560" height="34" fill="#E3E7EE"/>
        <circle cx="42" cy="37" r="7" fill="#C8431F"/><circle cx="64" cy="37" r="7" fill="#FFC83D"/><circle cx="86" cy="37" r="7" fill="#17794A"/>
        ${choice(
          0,
          'El sitio .edu con la fuente',
          `<g>
             <rect class="k-thin" x="110" y="26" width="300" height="22" rx="11" fill="#FFFFFF"/>
             <text x="126" y="43" font-family="Nunito" font-weight="800" font-size="15" fill="#17794A">https://salud.universidad.edu</text>
             <rect x="40" y="70" width="320" height="230" fill="#FFFFFF" class="k-thin"/>
             <text x="56" y="104" font-family="Fredoka" font-weight="700" font-size="24" fill="#1F2A44">La obesidad infantil</text>
             <g fill="#C9CED8"><rect x="56" y="122" width="280" height="10" rx="5"/><rect x="56" y="142" width="250" height="10" rx="5"/><rect x="56" y="162" width="270" height="10" rx="5"/></g>
             <g transform="translate(70 196)">
               <rect x="0" y="40" width="34" height="40" fill="#9FD3E8" class="k-thin"/><rect x="50" y="20" width="34" height="60" fill="#3B5B8C" class="k-thin"/><rect x="100" y="0" width="34" height="80" fill="#17794A" class="k-thin"/>
             </g>
             <text x="220" y="250" font-family="Nunito" font-weight="800" font-size="14" fill="#4A5571">Actualización: 2026</text>
             <text x="220" y="274" font-family="Nunito" font-weight="800" font-size="14" fill="#17794A">✓ Fuentes citadas</text>
           </g>`,
        )}
        ${choice(
          1,
          'El anuncio publicitario',
          `<g transform="translate(380 70)">
             <rect class="k amb-pulse" width="180" height="230" rx="10" fill="#FFC83D"/>
             <text x="90" y="40" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="24" fill="#C8431F">¡OFERTA!</text>
             <text x="90" y="100" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="54" fill="#1F2A44">99%</text>
             <text x="90" y="132" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="15" fill="#1F2A44">de los médicos</text>
             <text x="90" y="152" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="15" fill="#1F2A44">lo recomiendan</text>
             <rect class="k" x="30" y="176" width="120" height="36" rx="18" fill="#C8431F"/>
             <text x="90" y="200" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="17" fill="#FFFAF0">¡COMPRA YA!</text>
           </g>`,
        )}
      </g>
      ${choice(
        2,
        'El proyecto de otro estudiante',
        `<g transform="translate(990 600) rotate(10)">
           <rect class="k" x="-80" y="-100" width="160" height="200" fill="#FFFFFF"/>
           <rect class="k" x="-90" y="-110" width="160" height="200" fill="#FFFAF0"/>
           <text x="-10" y="-70" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="20" fill="#3B5B8C">Proyecto</text>
           <text x="-10" y="-44" text-anchor="middle" font-family="Fredoka" font-weight="500" font-size="17" fill="#1F2A44">de Ana R.</text>
           <g fill="#C9CED8"><rect x="-70" y="-20" width="120" height="8" rx="4"/><rect x="-70" y="0" width="100" height="8" rx="4"/><rect x="-70" y="20" width="110" height="8" rx="4"/></g>
           <text x="-10" y="70" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="22" fill="#17794A">A+</text>
         </g>`,
      )}
      <g transform="translate(140 620) rotate(-8)">
        <rect class="k" width="150" height="110" rx="6" fill="#3B5B8C"/>
        <rect class="k" x="12" y="12" width="126" height="86" fill="#FFFAF0"/>
        <path d="M24 34h100M24 54h86M24 74h94" stroke="#C9CED8" stroke-width="6"/>
      </g>`,
    fore: `
      <g transform="translate(600 720)">
        <rect class="k" x="-260" y="-40" width="520" height="110" rx="14" fill="#C9CED8"/>
        <g fill="#FFFAF0" stroke="#1F2A44" stroke-width="3">${Array.from({ length: 24 }, (_, i) => `<rect x="${-240 + (i % 12) * 40}" y="${-28 + Math.floor(i / 12) * 34}" width="32" height="26" rx="5"/>`).join('')}</g>
      </g>
      ${hand(430, 830, 18, 'flat')}
      ${hand(770, 830, -18, 'flat', true)}`,
  });
