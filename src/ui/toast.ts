/** Pop-ups for live-mode news ("¡Leo te robó 210 puntos!"). Read out by screen readers. */
export function toast(text: string, tone: 'bad' | 'good' | 'info' = 'bad', ms = 4200, extra = ''): void {
  let box = document.getElementById('toasts');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toasts';
    box.className = 'toasts';
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'assertive');
    document.body.append(box);
  }
  const t = document.createElement('div');
  t.className = `toast toast-${tone} ${extra}`.trim();
  t.dataset.testid = 'toast';
  t.textContent = text;
  box.append(t);
  setTimeout(() => {
    t.classList.add('out');
    setTimeout(() => t.remove(), 300);
  }, ms);
}

export function clearToasts(): void {
  document.getElementById('toasts')?.replaceChildren();
}
