import { ICONS, esc, h, unitLabel, type App } from '../app';
import { applySkin } from '../camera/fallback';
import { avatarSvg } from '../avatar/Avatar';
import { healthyCount, resetDay, scoreBand, setFace } from '../state';
import { dayArc } from '../ui/dayArc';
import { helpToggle } from '../ui/helpToggle';

export function mountResults(app: App): () => void {
  const { content, state } = app;
  const total = content.stops.length;
  const pct = state.happiness;
  const good = healthyCount(state);
  const band = scoreBand(pct);
  const missed = content.stops
    .map((stop, i) => ({ stop, i, a: state.answers[i] }))
    .filter((x) => !x.a?.healthy);

  const recap = content.stops
    .map((stop, i) => {
      const a = state.answers[i];
      const ok = !!a?.healthy;
      const chosen = a ? stop.options[a.optionIndex] : null;
      return `<li class="recap-item ${ok ? 'is-good' : 'is-bad'}">
        <span class="recap-mark">${ok ? ICONS.check : ICONS.x}<span class="sr-only">${ok ? 'Saludable' : 'No saludable'}</span></span>
        <span class="recap-time">${esc(stop.time)}</span>
        <span class="recap-label">${esc(stop.label)}</span>
        <span class="recap-unit">${esc(unitLabel(stop.unit))}</span>
        ${chosen ? `<span class="recap-choice"><span class="es">${esc(chosen.es)}</span><span class="en" lang="en">${esc(chosen.en)}</span></span>` : ''}
      </li>`;
    })
    .join('');

  const remember = missed.length
    ? `<ul class="remember-list">${missed
        .map(({ stop }) => {
          const best = stop.options.find((o) => o.healthy)!;
          return `<li>
            <span class="remember-where">${esc(stop.time)} · ${esc(stop.label)}</span>
            <span class="remember-q"><span class="es">${esc(stop.prompt.es)}</span><span class="en" lang="en">${esc(stop.prompt.en)}</span></span>
            <span class="remember-a">${ICONS.check}<span><span class="es">${esc(best.es)}</span><span class="en" lang="en">${esc(best.en)}</span></span></span>
          </li>`;
        })
        .join('')}</ul>`
    : `<p class="remember-none">¡Tomaste todas las decisiones saludables! No hay nada que repasar.</p>`;

  const el = h('section', { class: `screen screen-results band-${band.key}`, 'aria-labelledby': 'results-title' });
  el.innerHTML = `
    <div class="results-top">
      <span class="results-kicker">10:00 p. m. · Fin del día</span>
    </div>
    <div class="results-grid">
      <div class="results-hero">
        <figure class="selfie">
          <div class="selfie-frame">
            ${avatarSvg({ faceUrl: state.faceUrl, outfit: 'pajamas', mood: band.mood, label: `Tu personaje al final del día: ${band.title}` })}
          </div>
          <figcaption>Mi día · ${pct}% feliz</figcaption>
        </figure>
        <div class="results-score">
          <h2 id="results-title" tabindex="-1" data-testid="results-title">${esc(band.title)}</h2>
          <p class="results-pct"><span data-testid="results-pct">${pct}%</span> <span class="results-pct-label">de Felicidad</span></p>
          <p class="results-count" data-testid="results-count">Tomaste ${good} de ${total} decisiones saludables</p>
          <p class="results-moral">Las decisiones pequeñas de cada día, como dormir bien, comer bien, moverte y ayudar a otros, hacen un día más feliz.</p>
          <div class="results-actions"></div>
        </div>
      </div>
      <div class="results-detail">
        <section class="results-arc" aria-label="Tu día">
          ${dayArc(total, state.answers)}
        </section>
        <section class="remember" aria-labelledby="remember-title">
          <h3 id="remember-title">Para recordar</h3>
          ${remember}
        </section>
        <section class="recap" aria-labelledby="recap-title">
          <h3 id="recap-title">Tus ${total} decisiones</h3>
          <ol class="recap-list">${recap}</ol>
        </section>
      </div>
    </div>`;

  el.querySelector('.results-top')!.append(helpToggle(app));

  const again = h(
    'button',
    { type: 'button', class: 'btn btn-primary btn-xl', 'data-testid': 'play-again' },
    `${ICONS.retry}<span>Jugar otra vez</span>`,
  );
  const newPhoto = h(
    'button',
    { type: 'button', class: 'btn btn-secondary', 'data-testid': 'new-photo' },
    `${ICONS.camera}<span>Nueva foto</span>`,
  );
  again.addEventListener('click', () => {
    resetDay(state, content); // same photo, reshuffled answers
    app.go('intro');
  });
  newPhoto.addEventListener('click', () => {
    setFace(state, null); // revokes the blob URL: the old photo is gone
    applySkin(null);
    resetDay(state, content);
    app.go('permission');
  });
  el.querySelector('.results-actions')!.append(again, newPhoto);

  app.root.append(el);
  app.announce(`${band.title} ${pct} por ciento de felicidad. Tomaste ${good} de ${total} decisiones saludables.`);
  return () => {};
}
