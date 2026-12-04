// Pure validator for stops.json. No imports, so it can run in the browser at
// startup and in vite.config.ts at build time (a bad edit fails the deploy).

export const SCENE_IDS = [
  'bedroom',
  'bathroom',
  'kitchen',
  'street',
  'classroom',
  'schoolyard',
  'cafeteria',
  'park',
  'community',
  'dining',
  'bedroom-night',
] as const;

export const OUTFITS = ['pajamas', 'casual', 'school', 'sport'] as const;
export const LIGHTINGS = [
  'dawn',
  'morning',
  'bright',
  'midday',
  'golden',
  'late-afternoon',
  'evening',
  'night',
] as const;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

function checkBilingual(v: unknown, where: string, errors: string[]): void {
  if (!isObj(v)) {
    errors.push(`${where}: debe tener "es" y "en".`);
    return;
  }
  if (!isStr(v.es)) errors.push(`${where}: falta el texto "es".`);
  if (!isStr(v.en)) errors.push(`${where}: falta el texto "en".`);
}

/** Returns a list of human-readable problems. Empty list means the content is valid. */
export function validateContent(data: unknown): string[] {
  const errors: string[] = [];
  if (!isObj(data)) return ['stops.json: el archivo no es un objeto JSON.'];

  const meta = data.meta;
  if (!isObj(meta)) errors.push('meta: falta.');
  else {
    if (!isStr(meta.title)) errors.push('meta.title: falta.');
    if (typeof meta.startHappiness !== 'number' || meta.startHappiness < 0 || meta.startHappiness > 100)
      errors.push('meta.startHappiness: debe ser un número de 0 a 100.');
    if (typeof meta.step !== 'number' || meta.step <= 0) errors.push('meta.step: debe ser un número positivo.');
  }

  const stops = data.stops;
  if (!Array.isArray(stops) || stops.length === 0) {
    errors.push('stops: debe ser una lista con al menos una parada.');
    return errors;
  }

  const ids = new Set<string>();
  stops.forEach((s: unknown, i: number) => {
    const at = `stops[${i}]`;
    if (!isObj(s)) {
      errors.push(`${at}: no es un objeto.`);
      return;
    }
    const where = isStr(s.id) ? `${at} (${s.id})` : at;
    if (!isStr(s.id)) errors.push(`${at}: falta "id".`);
    else if (ids.has(s.id)) errors.push(`${where}: "id" repetido.`);
    else ids.add(s.id);

    for (const key of ['time', 'label', 'unit'] as const) {
      if (!isStr(s[key])) errors.push(`${where}: falta "${key}".`);
    }
    if (s.topic !== undefined && !isStr(s.topic)) errors.push(`${where}: "topic" debe ser texto.`);
    if (!(SCENE_IDS as readonly unknown[]).includes(s.scene))
      errors.push(`${where}: "scene" debe ser uno de ${SCENE_IDS.join(', ')}.`);
    if (!(OUTFITS as readonly unknown[]).includes(s.outfit))
      errors.push(`${where}: "outfit" debe ser uno de ${OUTFITS.join(' | ')}.`);
    if (s.outfitOnHealthy !== undefined && !(OUTFITS as readonly unknown[]).includes(s.outfitOnHealthy))
      errors.push(`${where}: "outfitOnHealthy" debe ser uno de ${OUTFITS.join(' | ')}.`);
    if (!(LIGHTINGS as readonly unknown[]).includes(s.lighting))
      errors.push(`${where}: "lighting" debe ser uno de ${LIGHTINGS.join(', ')}.`);

    checkBilingual(s.prompt, `${where}.prompt`, errors);

    const opts = s.options;
    if (!Array.isArray(opts) || opts.length !== 3) {
      errors.push(`${where}.options: debe tener exactamente 3 opciones.`);
    } else {
      let healthy = 0;
      opts.forEach((o: unknown, j: number) => {
        checkBilingual(o, `${where}.options[${j}]`, errors);
        if (!isObj(o) || typeof o.healthy !== 'boolean')
          errors.push(`${where}.options[${j}]: "healthy" debe ser true o false.`);
        else if (o.healthy) healthy++;
      });
      if (healthy !== 1) errors.push(`${where}.options: debe haber exactamente una opción con "healthy": true (hay ${healthy}).`);
    }

    const fb = s.feedback;
    if (!isObj(fb)) errors.push(`${where}.feedback: falta.`);
    else {
      checkBilingual(fb.healthy, `${where}.feedback.healthy`, errors);
      checkBilingual(fb.unhealthy, `${where}.feedback.unhealthy`, errors);
    }
  });

  return errors;
}
