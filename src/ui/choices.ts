import { ICONS, esc, h } from '../app';
import type { Stop } from '../content/types';

const LETTERS = ['A', 'B', 'C'];

export interface Choices {
  el: HTMLElement;
  buttons: HTMLButtonElement[];
  /** Locks the list and marks chosen / healthy / dimmed options. */
  reveal(chosenOriginal: number): void;
  highlight(originalIndex: number | null): void;
}

/** order[displayPos] = original option index. */
export function createChoices(stop: Stop, order: number[], onPick: (displayPos: number) => void): Choices {
  const el = h('div', { class: 'choices', role: 'group', 'aria-label': 'Opciones' });
  const buttons = order.map((orig, pos) => {
    const opt = stop.options[orig];
    const b = h(
      'button',
      {
        type: 'button',
        class: 'choice',
        'data-original': String(orig),
        'data-testid': `choice-${pos}`,
        'aria-keyshortcuts': `${pos + 1} ${LETTERS[pos]}`,
      },
      `<span class="choice-key" aria-hidden="true">${LETTERS[pos]}</span>
       <span class="choice-text">
         <span class="es">${esc(opt.es)}</span>
         <span class="en" lang="en">${esc(opt.en)}</span>
       </span>
       <span class="choice-mark" aria-hidden="true"></span>
       <span class="choice-tag"></span>`,
    );
    b.addEventListener('click', () => onPick(pos));
    el.append(b);
    return b;
  });

  return {
    el,
    buttons,
    reveal(chosen: number) {
      el.classList.add('is-locked');
      buttons.forEach((b) => {
        const orig = Number(b.dataset.original);
        const healthy = stop.options[orig].healthy;
        b.setAttribute('aria-disabled', 'true');
        b.tabIndex = -1;
        const mark = b.querySelector('.choice-mark')!;
        const tag = b.querySelector('.choice-tag')!;
        if (orig === chosen) {
          b.classList.add(healthy ? 'is-correct' : 'is-wrong');
          mark.innerHTML = healthy ? ICONS.check : ICONS.x;
          tag.textContent = healthy ? 'Tu respuesta · Saludable' : 'Tu respuesta · No saludable';
        } else if (healthy) {
          b.classList.add('is-best');
          mark.innerHTML = ICONS.check;
          tag.textContent = 'La mejor opción';
        } else {
          b.classList.add('is-dim');
        }
      });
    },
    highlight(orig: number | null) {
      buttons.forEach((b) => b.classList.toggle('is-hover', orig !== null && Number(b.dataset.original) === orig));
    },
  };
}
