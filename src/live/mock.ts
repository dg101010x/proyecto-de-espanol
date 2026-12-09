// In-browser stand-in for the Supabase backend (`?live=mock`). Same rules as
// supabase/migrations/*_live_mode.sql, stored in localStorage and synced across
// tabs with BroadcastChannel. Test hooks (URL params, mock only):
//   mockchest=<card>  every healthy answer opens a chest of that card
//   mockdur=<seconds> allow games shorter than a minute
//   mockbots=<n>      when the game starts, add n fake players with random progress, answers and
//                     steals (to see how the teacher's screen looks with a full class)
// The mock teacher password starts as `prueba` (changeable, like the real one).
import type {
  Backend,
  CardKind,
  ChestResult,
  Effects,
  GameStats,
  LiveEvent,
  LiveGame,
  LivePlayer,
  SubmitResult,
} from './backend';

interface Store {
  games: Record<string, LiveGame & { created_at: string }>;
  hosts: Record<string, string>;
  players: Record<string, LivePlayer & { game_code: string }>;
  priv: Record<string, { token: string; total: number; power_stops: number[]; pending_chest: CardKind[] | null }>;
  events: (LiveEvent & { game_code: string })[];
  answers: { game_code: string; player_id: string; stop: number; ok: boolean; elapsed_ms: number }[];
  seq: number;
  teacher?: string;
  faces?: Record<string, { code: string; data: string }>;
}

const KEY = 'udf-live-mock';
const MOCK_PASSWORD = 'prueba';
const empty = (): Store => ({ games: {}, hosts: {}, players: {}, priv: {}, events: [], answers: [], seq: 0 });
const read = (): Store => {
  try {
    return { ...empty(), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return empty();
  }
};
const iso = (ms = Date.now()) => new Date(ms).toISOString();
const uuid = () => crypto.randomUUID();
const fail = (code: string): never => {
  throw new Error(code);
};
const BOT_NAMES = (
  'Ana Leo Sofi Mateo Luz Diego Valeria Tomás Camila Iván Paula Hugo Nora Bruno Elena Marco Rosa Pablo Julia Sergio ' +
  'Inés Óscar Lola Raúl Mía Dani Alba Nico Carla Leti Fede Gala Jano Zoe Rafa Maite Kike Olga Teo'
).split(' ');
const shuffle = <T>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

function pickCard(): CardKind {
  const r = Math.floor(Math.random() * 100);
  if (r < 14) return 'steal';
  if (r < 22) return 'swap';
  if (r < 34) return 'sleepy';
  if (r < 46) return 'half';
  if (r < 60) return 'fast';
  if (r < 76) return 'bonus500';
  if (r < 88) return 'double';
  return 'shield';
}

export function createMockBackend(): Backend {
  const params = new URLSearchParams(location.search);
  const forcedCard = params.get('mockchest') as CardKind | null;
  const minDur = params.get('mockdur') ? 1 : 60;
  const botCount = Math.max(0, Math.min(40, Number(params.get('mockbots')) || 0));
  const channel = new BroadcastChannel(KEY);
  const listeners = new Set<() => void>();
  channel.onmessage = () => listeners.forEach((l) => l());

  /** Read-modify-write the shared store, then tell every tab (including this one). */
  function tx<T>(fn: (s: Store) => T): Promise<T> {
    const s = read();
    try {
      const out = fn(s);
      localStorage.setItem(KEY, JSON.stringify(s));
      channel.postMessage('change');
      queueMicrotask(() => listeners.forEach((l) => l()));
      return Promise.resolve(out);
    } catch (e) {
      return Promise.reject(e);
    }
  }

  const clampDur = (d: number) => Math.max(minDur, Math.min(1800, Math.round(d)));
  const checkHost = (s: Store, code: string, token: string) => {
    if (s.hosts[code] !== token) fail('not_host');
  };

  /** Test hook: a full class with random progress, answers (some questions much harder) and steals. */
  function seedBots(s: Store, code: string) {
    const bots = BOT_NAMES.slice(0, botCount).filter(
      (n) => !Object.values(s.players).some((p) => p.game_code === code && p.nickname === n),
    );
    const hard = [3, 7, 11];
    for (const nickname of bots) {
      const id = uuid();
      const answered = Math.floor(Math.random() * 16);
      let healthy = 0;
      for (let stop = 0; stop < answered; stop++) {
        const ok = Math.random() > (hard.includes(stop) ? 0.7 : 0.15);
        if (ok) healthy++;
        s.answers.push({ game_code: code, player_id: id, stop, ok, elapsed_ms: 1500 + Math.floor(Math.random() * 12000) });
      }
      s.players[id] = {
        id, game_code: code, nickname, score: healthy * 700 + Math.floor(Math.random() * 600), answered, healthy,
        finished: answered >= 15, shield: Math.random() < 0.15, effects: {}, created_at: iso(),
      };
    }
    const ids = Object.values(s.players).filter((p) => p.game_code === code).map((p) => p.id);
    const kinds: CardKind[] = ['steal', 'steal', 'steal', 'swap', 'sleepy', 'half', 'fast'];
    for (let i = 0; i < 14 && ids.length > 1; i++) {
      const [actor, target] = shuffle(ids);
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      s.events.push({
        id: ++s.seq, game_code: code, kind, actor_id: actor, target_id: target,
        amount: kind === 'steal' ? 100 + Math.floor(Math.random() * 300) : 0, created_at: iso(),
      });
    }
  }

  return {
    offset: 0,
    createGame: (d, pw) =>
      tx((s) => {
        if (pw !== (s.teacher ?? MOCK_PASSWORD)) fail('bad_password');
        let code: string;
        do code = String(100000 + Math.floor(Math.random() * 900000));
        while (s.games[code]);
        s.games[code] = { code, status: 'lobby', duration_s: clampDur(d), starts_at: null, ends_at: null, created_at: iso() };
        const token = uuid();
        s.hosts[code] = token;
        return { code, token };
      }),
    setFace: (id, token, data) =>
      tx((s) => {
        if (s.priv[id]?.token !== token) fail('not_player');
        s.faces ??= {};
        if (data === null) {
          delete s.faces[id];
          return;
        }
        if (data.length > 20000 || !data.startsWith('data:image/jpeg;base64,')) fail('bad_face');
        s.faces[id] = { code: s.players[id].game_code, data };
      }),
    getFaces: (code) =>
      Promise.resolve(
        Object.fromEntries(
          Object.entries(read().faces ?? {})
            .filter(([, f]) => f.code === code)
            .map(([id, f]) => [id, f.data]),
        ),
      ),
    checkTeacher: (pw) => Promise.resolve(pw === (read().teacher ?? MOCK_PASSWORD)),
    setTeacherPassword: (oldPw, newPw) =>
      tx((s) => {
        if (oldPw !== (s.teacher ?? MOCK_PASSWORD)) fail('bad_password');
        if (newPw.length < 6) fail('weak_password');
        s.teacher = newPw;
      }),
    setDuration: (code, token, d) =>
      tx((s) => {
        checkHost(s, code, token);
        if (s.games[code].status === 'lobby') s.games[code].duration_s = clampDur(d);
      }),
    startGame: (code, token) =>
      tx((s) => {
        checkHost(s, code, token);
        const g = s.games[code];
        if (g.status === 'lobby') {
          g.status = 'playing';
          g.starts_at = iso();
          g.ends_at = iso(Date.now() + g.duration_s * 1000);
          if (botCount) seedBots(s, code);
        }
      }),
    endGame: (code, token) =>
      tx((s) => {
        checkHost(s, code, token);
        const g = s.games[code];
        if (g.status !== 'ended') {
          g.status = 'ended';
          g.ends_at = iso(Math.min(Date.parse(g.ends_at ?? iso()), Date.now()));
        }
      }),
    joinGame: (code, nickname, total) =>
      tx((s) => {
        const g = s.games[code] ?? fail('no_game');
        if (g.status === 'ended' || (g.ends_at && Date.now() > Date.parse(g.ends_at))) fail('game_over');
        const nick = nickname.replace(/\s+/g, ' ').trim();
        if (nick.length < 1 || nick.length > 16) fail('bad_nickname');
        const taken = Object.values(s.players).some(
          (p) => p.game_code === code && p.nickname.toLowerCase() === nick.toLowerCase(),
        );
        if (taken) fail('nick_taken');
        const id = uuid();
        const token = uuid();
        s.players[id] = {
          id, game_code: code, nickname: nick, score: 0, answered: 0, healthy: 0,
          finished: false, shield: false, effects: {}, created_at: iso(),
        };
        const stops = Array.from({ length: total - 1 }, (_, i) => i + 1);
        s.priv[id] = {
          token, total,
          power_stops: forcedCard ? Array.from({ length: total }, (_, i) => i) : shuffle(stops).slice(0, 3),
          pending_chest: null,
        };
        return { id, token, nickname: nick };
      }),
    submitAnswer: (id, token, stop, healthy, elapsedMs) =>
      tx((s): SubmitResult => {
        const p = s.players[id];
        const pp = s.priv[id];
        if (!p || pp?.token !== token) fail('not_player');
        const g = s.games[p.game_code];
        if (g.status !== 'playing' || Date.now() > Date.parse(g.ends_at!) + 2000) {
          if (g.status === 'playing') g.status = 'ended';
          fail('game_over');
        }
        if (p.finished || stop !== p.answered) fail('out_of_order');
        const fx: Effects = { ...p.effects };
        const due = (k: keyof Effects) => fx[k] !== undefined && fx[k]! <= stop;
        const fast = due('fast');
        const half = due('half');
        const dbl = due('double');
        const limit = fast ? 10000 : 20000;
        const elapsed = Math.max(0, Math.min(elapsedMs, limit));
        let points = 0;
        if (healthy && elapsed < limit) {
          points = Math.round(1000 * (1 - elapsed / limit / 2));
          if (half) {
            points = Math.floor(points / 2);
            delete fx.half;
          }
          if (dbl) {
            points *= 2;
            delete fx.double;
          }
        }
        if (fast) delete fx.fast;
        if (due('sleepy')) delete fx.sleepy;
        const chest = points > 0 && pp.power_stops.includes(stop);
        pp.pending_chest = chest ? [0, 1, 2].map(() => forcedCard ?? pickCard()) : null;
        p.score += points;
        p.answered += 1;
        if (points > 0) p.healthy += 1;
        p.finished = p.answered >= pp.total;
        p.effects = fx;
        s.answers.push({ game_code: p.game_code, player_id: id, stop, ok: points > 0, elapsed_ms: elapsed });
        return { points, score: p.score, effects: fx, half: half && points > 0, double: dbl && points > 0, chest, finished: p.finished };
      }),
    openChest: (id, token, cardIdx) =>
      tx((s): ChestResult => {
        const pp = s.priv[id];
        if (!pp || pp.token !== token) fail('not_player');
        if (!pp.pending_chest) fail('no_chest');
        const cards = pp.pending_chest!;
        let card = cards[Math.max(0, Math.min(2, cardIdx))];
        pp.pending_chest = null;
        const me = s.players[id];
        const others = Object.values(s.players).filter((p) => p.game_code === me.game_code && p.id !== id);
        let t: (typeof others)[number] | undefined;
        if (card === 'steal') t = shuffle(others.filter((p) => p.score > 0))[0];
        else if (card === 'swap') t = shuffle(others)[0];
        else if (card === 'sleepy' || card === 'half' || card === 'fast') t = shuffle(others.filter((p) => !p.finished))[0];
        if (['steal', 'swap', 'sleepy', 'half', 'fast'].includes(card) && !t) card = 'bonus300';
        let amount = 0;
        let blocked = false;
        if (t && t.shield) {
          t.shield = false;
          blocked = true;
        } else if (card === 'steal' && t) {
          amount = Math.floor(t.score * 0.2);
          t.score -= amount;
          me.score += amount;
        } else if (card === 'swap' && t) {
          amount = t.score - me.score;
          [me.score, t.score] = [t.score, me.score];
        } else if ((card === 'sleepy' || card === 'half' || card === 'fast') && t) {
          t.effects = { ...t.effects, [card]: t.answered + 1 };
        } else if (card === 'bonus500' || card === 'bonus300') {
          amount = card === 'bonus500' ? 500 : 300;
          me.score += amount;
        } else if (card === 'double') {
          me.effects = { ...me.effects, double: me.answered };
        } else if (card === 'shield') {
          me.shield = true;
        }
        s.events.push({
          id: ++s.seq, game_code: me.game_code, kind: blocked ? 'blocked' : card,
          actor_id: id, target_id: t?.id ?? null, amount, created_at: iso(),
        });
        return { card, cards, blocked, amount, target: t?.nickname ?? null, score: me.score };
      }),

    getStats: (code) =>
      Promise.resolve().then((): GameStats => {
        const s = read();
        const rows = s.answers.filter((a) => a.game_code === code);
        const byStop = new Map<number, { n: number; missed: number }>();
        const byPlayer = new Map<string, { ok: number; ms: number[] }>();
        for (const a of rows) {
          const q = byStop.get(a.stop) ?? { n: 0, missed: 0 };
          q.n++;
          if (!a.ok) q.missed++;
          byStop.set(a.stop, q);
          const pl = byPlayer.get(a.player_id) ?? { ok: 0, ms: [] };
          if (a.ok) {
            pl.ok++;
            pl.ms.push(a.elapsed_ms);
          }
          byPlayer.set(a.player_id, pl);
        }
        return {
          stops: [...byStop].sort((x, y) => x[0] - y[0]).map(([stop, q]) => ({ stop, ...q })),
          players: [...byPlayer].map(([id, q]) => ({
            id, ok: q.ok, avg_ms: q.ms.length ? Math.round(q.ms.reduce((a, b) => a + b, 0) / q.ms.length) : null,
          })),
        };
      }),

    async watch(code, w) {
      const seen = new Set(read().events.filter((e) => e.game_code === code).map((e) => e.id));
      const emit = () => {
        const s = read();
        const g = s.games[code];
        if (g) w.game?.(g);
        w.players?.(Object.values(s.players).filter((p) => p.game_code === code));
        for (const e of s.events) {
          if (e.game_code !== code || seen.has(e.id)) continue;
          seen.add(e.id);
          w.event?.(e);
        }
      };
      emit();
      listeners.add(emit);
      return () => listeners.delete(emit);
    },
  };
}
