// Live mode ("modo en vivo"): one interface, two implementations.
// The real one talks to Supabase; `?live=mock` swaps in an in-browser copy of the
// same rules, shared across tabs, so tests and offline demos need no network.

export type GameStatus = 'lobby' | 'playing' | 'ended';

export interface LiveGame {
  code: string;
  status: GameStatus;
  duration_s: number;
  starts_at: string | null;
  ends_at: string | null;
}

/** Pending effects: kind → first stop index it applies to. */
export type Effects = Partial<Record<'sleepy' | 'half' | 'fast' | 'double', number>>;

export interface LivePlayer {
  id: string;
  nickname: string;
  score: number;
  answered: number;
  healthy: number;
  finished: boolean;
  shield: boolean;
  effects: Effects;
  created_at: string;
}

export type CardKind = 'steal' | 'swap' | 'sleepy' | 'half' | 'fast' | 'bonus500' | 'bonus300' | 'double' | 'shield';
export type EventKind = CardKind | 'blocked';

export interface LiveEvent {
  id: number;
  kind: EventKind;
  actor_id: string | null;
  target_id: string | null;
  amount: number | null;
  created_at: string;
}

export interface SubmitResult {
  points: number;
  score: number;
  effects: Effects;
  half: boolean;
  double: boolean;
  chest: boolean;
  finished: boolean;
}

export interface ChestResult {
  card: CardKind;
  cards: CardKind[];
  blocked: boolean;
  amount: number;
  target: string | null;
  score: number;
}

/** Class totals for the teacher's screen (from the server's `game_stats`). */
export interface GameStats {
  /** Per question: how many answered it and how many missed it (unhealthy choice or timeout). */
  stops: { stop: number; n: number; missed: number }[];
  /** Per player: right answers and the average time of those, in ms. */
  players: { id: string; ok: number; avg_ms: number | null }[];
}

export interface Watchers {
  game?: (g: LiveGame) => void;
  players?: (list: LivePlayer[]) => void;
  event?: (e: LiveEvent) => void;
}

export interface Backend {
  /** Server clock minus local clock, in ms (updated by every call that returns `now`). */
  offset: number;
  /** Needs the teacher password (checked on the server). */
  createGame(durationS: number, password: string): Promise<{ code: string; token: string }>;
  /** true when the teacher password is right. */
  checkTeacher(password: string): Promise<boolean>;
  setTeacherPassword(oldPassword: string, newPassword: string): Promise<void>;
  setDuration(code: string, token: string, durationS: number): Promise<void>;
  startGame(code: string, token: string): Promise<void>;
  endGame(code: string, token: string): Promise<void>;
  joinGame(code: string, nickname: string, total: number): Promise<{ id: string; token: string; nickname: string }>;
  submitAnswer(playerId: string, token: string, stop: number, healthy: boolean, elapsedMs: number): Promise<SubmitResult>;
  openChest(playerId: string, token: string, card: number): Promise<ChestResult>;
  /** Stores (or with null, deletes) this player's small face photo for the podium. */
  setFace(playerId: string, token: string, data: string | null): Promise<void>;
  /** Faces uploaded in a game, by player id. */
  getFaces(code: string): Promise<Record<string, string>>;
  /** Totals per question and per player, for the teacher's dashboard. */
  getStats(code: string): Promise<GameStats>;
  /** Loads the current state, then streams changes. Returns an unsubscribe function. */
  watch(code: string, w: Watchers): Promise<() => void>;
}

/** Error codes raised by the server, turned into Spanish for players. */
export const ERRORS: Record<string, string> = {
  no_game: 'No existe un juego con ese código. Revisa los números.',
  game_over: 'Ese juego ya terminó.',
  nick_taken: 'Ese nombre ya está en uso. Elige otro.',
  bad_nickname: 'Escribe un nombre de 1 a 16 letras.',
  not_host: 'Solo el profesor puede hacer eso.',
  not_player: 'No encontramos tu jugador. Vuelve a entrar con el código.',
  out_of_order: 'Tu respuesta llegó fuera de orden.',
  no_chest: 'Ese cofre ya está abierto.',
  bad_password: 'Contraseña incorrecta.',
  bad_face: 'No se pudo enviar tu foto.',
  weak_password: 'La nueva contraseña necesita al menos 6 caracteres.',
  network: 'No hay conexión. Revisa el internet e inténtalo otra vez.',
};

export function errorCode(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  const known = Object.keys(ERRORS).find((k) => msg.includes(k));
  return known ?? 'network';
}

export const errorText = (e: unknown) => ERRORS[errorCode(e)];

/** Face photos are small JPEG data URLs; anything else (from a hand-made request) is ignored. */
export const isSafeFace = (s: unknown): s is string =>
  typeof s === 'string' && s.length <= 20000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s);

export const sortPlayers = (list: LivePlayer[]) =>
  list.slice().sort((a, b) => b.score - a.score || b.healthy - a.healthy || a.created_at.localeCompare(b.created_at));

let backend: Promise<Backend> | null = null;

/** The backend for this page: mock with `?live=mock`, otherwise Supabase (loaded on demand). */
export function getBackend(): Promise<Backend> {
  if (!backend) {
    const mock = new URLSearchParams(location.search).get('live') === 'mock';
    backend = mock
      ? import('./mock').then((m) => m.createMockBackend())
      : import('./supabase').then((m) => m.createSupabaseBackend());
  }
  return backend;
}
