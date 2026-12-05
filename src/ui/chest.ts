import { ICONS, esc, h } from '../app';
import { errorText, type ChestResult } from '../live/backend';
import { CARDS, chestOutcome } from '../live/cards';

/**
 * The cofre: three face-down cards. Flip one; the server decides what it was and
 * who it hit. Resolves when the player closes it.
 */
export function openChestDialog(open: (card: number) => Promise<ChestResult>): Promise<ChestResult | null> {
  return new Promise((resolve) => {
    const prev = document.activeElement as HTMLElement | null;
    const overlay = h('div', { class: 'chest-overlay', 'data-testid': 'chest' });
    const dialog = h('div', {
      class: 'chest-dialog card',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'chest-title',
    });
    dialog.innerHTML = `
      <p class="eyebrow">¡Respuesta correcta en una pregunta especial!</p>
      <h2 id="chest-title" tabindex="-1">¡Un cofre! Elige una carta.</h2>
      <div class="chest-cards"></div>
      <p class="chest-result" aria-live="polite"></p>
      <div class="chest-actions"></div>`;
    overlay.append(dialog);

    const cardsEl = dialog.querySelector<HTMLElement>('.chest-cards')!;
    const resultEl = dialog.querySelector<HTMLElement>('.chest-result')!;
    const actions = dialog.querySelector<HTMLElement>('.chest-actions')!;
    let busy = false;
    let result: ChestResult | null = null;

    const buttons = [0, 1, 2].map((i) => {
      const b = h(
        'button',
        { type: 'button', class: 'chest-card', 'data-testid': `chest-card-${i}`, 'aria-label': `Carta ${i + 1}` },
        `<span class="chest-back" aria-hidden="true">?</span><span class="chest-face"></span>`,
      );
      b.addEventListener('click', () => flip(i));
      cardsEl.append(b);
      return b;
    });

    const done = h(
      'button',
      { type: 'button', class: 'btn btn-primary', 'data-testid': 'chest-done', hidden: true },
      `<span>Seguir</span>${ICONS.arrow}`,
    );
    done.addEventListener('click', close);
    actions.append(done);

    async function flip(i: number) {
      if (busy || result) return;
      busy = true;
      buttons[i].classList.add('is-picked');
      try {
        result = await open(i);
      } catch (e) {
        resultEl.textContent = errorText(e);
        busy = false;
        done.hidden = false;
        done.focus();
        return;
      }
      result.cards.forEach((kind, j) => {
        const info = CARDS[j === i ? result!.card : kind];
        const b = buttons[j];
        b.querySelector('.chest-face')!.innerHTML = `<strong>${esc(info.title)}</strong><span>${esc(info.desc)}</span>`;
        b.classList.add('is-flipped', info.kind === 'attack' ? 'is-attack' : 'is-bonus');
        if (j !== i) b.classList.add('is-other');
        b.setAttribute('aria-label', `${j === i ? 'Tu carta' : 'Otra carta'}: ${info.title}`);
        b.disabled = true;
      });
      resultEl.textContent = chestOutcome(result);
      done.hidden = false;
      done.focus({ preventScroll: true });
    }

    function onKey(e: KeyboardEvent) {
      const n = { '1': 0, '2': 1, '3': 2 }[e.key];
      if (n !== undefined && !result) {
        e.preventDefault();
        e.stopPropagation();
        void flip(n);
      } else if (e.key === 'Escape' && !done.hidden) close();
      else if (e.key === 'Tab') {
        // Keep focus inside the dialog.
        const f = [...dialog.querySelectorAll<HTMLElement>('button:not([disabled]):not([hidden])')];
        if (!f.length) return;
        const idx = f.indexOf(document.activeElement as HTMLElement);
        const next = e.shiftKey ? (idx <= 0 ? f.length - 1 : idx - 1) : (idx + 1) % f.length;
        e.preventDefault();
        f[next].focus();
      }
    }

    function close() {
      document.removeEventListener('keydown', onKey, true);
      overlay.remove();
      prev?.focus({ preventScroll: true });
      resolve(result);
    }

    document.addEventListener('keydown', onKey, true);
    document.body.append(overlay);
    buttons[0].focus({ preventScroll: true });
  });
}
