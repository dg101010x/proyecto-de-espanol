/**
 * P1-4 read-aloud: speaks Spanish text with an on-device Spanish voice.
 * The button stays hidden when the Chromebook has no Spanish voice.
 */
const ICON = `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;

function spanishVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('es'));
  return voices.find((v) => /es-(MX|US)/i.test(v.lang)) ?? voices.find((v) => /es-ES/i.test(v.lang)) ?? voices[0] ?? null;
}

export function speakButton(getText: () => string): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'speak';
  btn.setAttribute('aria-label', 'Escuchar en español');
  btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML = ICON;
  btn.hidden = true;

  const sync = () => (btn.hidden = !spanishVoice());
  sync();
  if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', sync);

  btn.addEventListener('click', () => {
    const voice = spanishVoice();
    if (!voice) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(getText());
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.9;
    u.onend = u.onerror = () => btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-pressed', 'true');
    speechSynthesis.speak(u);
  });
  return btn;
}

export function stopSpeaking(): void {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}
