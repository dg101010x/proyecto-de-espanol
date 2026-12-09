import type { Content, Mood, Outfit, Stop } from './content/types';
import type { PlayerSession } from './live/session';

export type Screen =
  | 'start'
  | 'permission'
  | 'capture'
  | 'confirm'
  | 'intro'
  | 'stop'
  | 'results'
  // modo en vivo
  | 'teacher'
  | 'host'
  | 'join'
  | 'lobby'
  | 'wait'
  | 'podium';

export interface Answer {
  /** Index into stop.options (original order, not display order); -1 = ran out of time. */
  optionIndex: number;
  healthy: boolean;
}

/**
 * Single serializable game state (P2: could later be sent to a class leaderboard).
 * faceUrl is a blob: URL that lives only in this tab's memory.
 */
export interface GameState {
  screen: Screen;
  faceUrl: string | null;
  stopIndex: number;
  answers: (Answer | null)[];
  happiness: number;
  /** shuffledOrders[stop][displayPosition] = original option index */
  shuffledOrders: number[][];
  /** Set while this device is a player in a live game; null in solo mode. */
  live: PlayerSession | null;
}

export function shuffle<T>(items: readonly T[], rand: () => number = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createState(content: Content): GameState {
  return {
    screen: 'start',
    faceUrl: null,
    stopIndex: 0,
    answers: content.stops.map(() => null),
    happiness: content.meta.startHappiness,
    shuffledOrders: content.stops.map((s) => shuffle(s.options.map((_, i) => i))),
    live: null,
  };
}

/** Resets the day (keeps the photo) and reshuffles every stop's options. */
export function resetDay(state: GameState, content: Content): void {
  state.stopIndex = 0;
  state.answers = content.stops.map(() => null);
  state.happiness = content.meta.startHappiness;
  state.shuffledOrders = content.stops.map((s) => shuffle(s.options.map((_, i) => i)));
}

export function setFace(state: GameState, url: string | null): void {
  if (state.faceUrl && state.faceUrl !== url) URL.revokeObjectURL(state.faceUrl);
  state.faceUrl = url;
}

export const clamp = (n: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));

/** Records an answer for the current stop. Returns null if the stop was already answered. */
export function answerCurrent(state: GameState, content: Content, displayPos: number): Answer | null {
  const i = state.stopIndex;
  if (state.answers[i]) return null;
  const optionIndex = state.shuffledOrders[i][displayPos];
  const opt = content.stops[i].options[optionIndex];
  if (!opt) return null;
  const answer: Answer = { optionIndex, healthy: opt.healthy };
  state.answers[i] = answer;
  state.happiness = clamp(state.happiness + (opt.healthy ? content.meta.step : -content.meta.step));
  return answer;
}

/** Live mode: the 20 s ran out. Counts as a not-healthy answer. */
export function answerTimeout(state: GameState, content: Content): Answer | null {
  const i = state.stopIndex;
  if (state.answers[i]) return null;
  const answer: Answer = { optionIndex: -1, healthy: false };
  state.answers[i] = answer;
  state.happiness = clamp(state.happiness - content.meta.step);
  return answer;
}

export function healthyCount(state: GameState): number {
  return state.answers.filter((a) => a?.healthy).length;
}

export function outfitFor(stop: Stop, answer: Answer | null): Outfit {
  if (answer?.healthy && stop.outfitOnHealthy) return stop.outfitOnHealthy;
  return stop.outfit;
}

export function moodFor(answer: Answer | null): Mood {
  if (!answer) return 'neutral';
  return answer.healthy ? 'happy' : 'sad';
}

export interface Band {
  key: 'super' | 'muy' | 'normal' | 'dificil';
  title: string;
  mood: Mood;
}

export function scoreBand(pct: number): Band {
  if (pct >= 90) return { key: 'super', title: '¡Un día súper feliz!', mood: 'happy' };
  if (pct >= 70) return { key: 'muy', title: '¡Un día muy feliz!', mood: 'happy' };
  if (pct >= 50) return { key: 'normal', title: 'Un día normal', mood: 'neutral' };
  return { key: 'dificil', title: 'Un día difícil. ¡Mañana es otro día!', mood: 'sad' };
}
