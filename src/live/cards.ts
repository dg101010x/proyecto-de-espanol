import type { CardKind, ChestResult, EventKind } from './backend';

export interface CardInfo {
  title: string;
  desc: string;
  kind: 'attack' | 'bonus';
}

/** Chest cards, as shown when they flip. */
export const CARDS: Record<CardKind, CardInfo> = {
  steal: { title: '¡Robar!', desc: 'Le quitas el 20 % de sus puntos a alguien.', kind: 'attack' },
  swap: { title: '¡Intercambiar!', desc: 'Cambias tu puntaje con el de alguien.', kind: 'attack' },
  sleepy: { title: '¡A dormir!', desc: 'Alguien cierra los ojos 4 segundos en su próxima pregunta.', kind: 'attack' },
  half: { title: '¡Comida chatarra!', desc: 'La próxima respuesta correcta de alguien vale la mitad.', kind: 'attack' },
  fast: { title: '¡Reloj rápido!', desc: 'Alguien solo tiene 10 segundos en su próxima pregunta.', kind: 'attack' },
  bonus500: { title: '+500', desc: 'Ganas 500 puntos.', kind: 'bonus' },
  bonus300: { title: '+300', desc: 'Ganas 300 puntos.', kind: 'bonus' },
  double: { title: '×2', desc: 'Tu próxima respuesta correcta vale el doble.', kind: 'bonus' },
  shield: { title: '¡Escudo!', desc: 'Bloqueas el próximo ataque contra ti.', kind: 'bonus' },
};

/** What happened, told to the player who flipped the card. */
export function chestOutcome(r: ChestResult): string {
  const t = r.target ?? 'alguien';
  if (r.blocked) return `¡${t} tenía un escudo! Tu ataque no funcionó.`;
  switch (r.card) {
    case 'steal':
      return `Le robaste ${r.amount} puntos a ${t}.`;
    case 'swap':
      return r.amount >= 0 ? `Cambiaste tu puntaje con ${t}: ganaste ${r.amount} puntos.` : `Cambiaste tu puntaje con ${t}: perdiste ${-r.amount} puntos. ¡Uy!`;
    case 'sleepy':
      return `${t} va a cerrar los ojos en su próxima pregunta.`;
    case 'half':
      return `La próxima respuesta correcta de ${t} vale la mitad.`;
    case 'fast':
      return `${t} solo tiene 10 segundos en su próxima pregunta.`;
    case 'bonus300':
      return 'No hay a quién atacar, así que ganas 300 puntos.';
    default:
      return CARDS[r.card].desc;
  }
}

/** The host's live feed: third person. */
export function feedLine(kind: EventKind, actor: string, target: string, amount: number): string {
  switch (kind) {
    case 'steal':
      return `${actor} le robó ${amount} puntos a ${target}`;
    case 'swap':
      return `${actor} cambió su puntaje con ${target}`;
    case 'sleepy':
      return `${actor} hizo dormir a ${target}`;
    case 'half':
      return `${actor} le dio comida chatarra a ${target}`;
    case 'fast':
      return `${actor} aceleró el reloj de ${target}`;
    case 'bonus500':
    case 'bonus300':
      return `${actor} ganó ${amount} puntos`;
    case 'double':
      return `${actor} tiene puntos dobles`;
    case 'shield':
      return `${actor} activó un escudo`;
    case 'blocked':
      return `El escudo de ${target} bloqueó a ${actor}`;
  }
}

/** A pop-up for the player who was hit (null when the event isn't about them). */
export function hitLine(kind: EventKind, actor: string, amount: number): string | null {
  switch (kind) {
    case 'steal':
      return `¡${actor} te robó ${amount} puntos!`;
    case 'swap':
      return `¡${actor} cambió su puntaje con el tuyo!`;
    case 'sleepy':
      return `¡${actor} te hizo dormir! En la próxima pregunta vas a cerrar los ojos.`;
    case 'half':
      return `¡${actor} te dio comida chatarra! Tu próxima respuesta correcta vale la mitad.`;
    case 'fast':
      return `¡${actor} aceleró tu reloj! Solo tienes 10 segundos en la próxima pregunta.`;
    case 'blocked':
      return `¡Tu escudo bloqueó el ataque de ${actor}!`;
    default:
      return null;
  }
}
