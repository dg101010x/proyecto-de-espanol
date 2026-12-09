import { createClient } from '@supabase/supabase-js';
import { SUPABASE_KEY, SUPABASE_URL } from './config';
import { isSafeFace, type Backend, type LiveEvent, type LiveGame, type LivePlayer } from './backend';

export function createSupabaseBackend(): Backend {
  const db = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
    const { data, error } = await db.rpc(fn, args);
    if (error) throw new Error(error.message || 'network');
    const now = (data as { now?: string } | null)?.now;
    if (now) api.offset = Date.parse(now) - Date.now();
    return data as T;
  }

  const api: Backend = {
    offset: 0,
    createGame: (d, pw) => rpc('create_game', { p_duration_s: d, p_password: pw }),
    checkTeacher: (pw) => rpc<boolean>('check_teacher', { p_password: pw }),
    setTeacherPassword: async (oldPw, newPw) => {
      await rpc('set_teacher_password', { p_old: oldPw, p_new: newPw });
    },
    setDuration: (code, token, d) => rpc('set_duration', { p_code: code, p_token: token, p_duration_s: d }),
    startGame: (code, token) => rpc('start_game', { p_code: code, p_token: token }),
    endGame: (code, token) => rpc('end_game', { p_code: code, p_token: token }),
    joinGame: (code, nickname, total) => rpc('join_game', { p_code: code, p_nickname: nickname, p_total: total }),
    submitAnswer: (id, token, stop, healthy, elapsed) =>
      rpc('submit_answer', {
        p_player: id,
        p_token: token,
        p_stop: stop,
        p_healthy: healthy,
        p_elapsed_ms: Math.round(elapsed),
      }),
    openChest: (id, token, card) => rpc('open_chest', { p_player: id, p_token: token, p_card: card }),
    setFace: async (id, token, data) => {
      await rpc('set_face', { p_player: id, p_token: token, p_data: data });
    },
    async getFaces(code) {
      const { data, error } = await db.from('faces').select('player_id,data').eq('game_code', code);
      if (error) throw new Error(error.message || 'network');
      const rows = (data ?? []) as { player_id: string; data: string }[];
      return Object.fromEntries(rows.filter((r) => isSafeFace(r.data)).map((r) => [r.player_id, r.data]));
    },

    getStats: (code) => rpc('game_stats', { p_code: code }),

    async watch(code, w) {
      const players = new Map<string, LivePlayer>();
      const seenEvents = new Set<number>();
      const emitPlayers = () => w.players?.([...players.values()]);

      async function load() {
        const [g, p] = await Promise.all([
          db.from('games').select('code,status,duration_s,starts_at,ends_at').eq('code', code).maybeSingle(),
          db.from('players').select('*').eq('game_code', code),
        ]);
        if (g.data) w.game?.(g.data as LiveGame);
        if (p.data) {
          players.clear();
          for (const row of p.data as LivePlayer[]) players.set(row.id, row);
          emitPlayers();
        }
      }

      await load();
      // Events that happened before we subscribed are history, not news.
      const past = await db.from('events').select('id').eq('game_code', code);
      for (const e of (past.data ?? []) as { id: number }[]) seenEvents.add(e.id);

      const channel = db
        .channel(`game-${code}-${Math.random().toString(36).slice(2)}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'games', filter: `code=eq.${code}` }, (m) => {
          if (m.new && 'code' in m.new) w.game?.(m.new as LiveGame);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'players', filter: `game_code=eq.${code}` }, (m) => {
          if (m.eventType === 'DELETE') players.delete((m.old as LivePlayer).id);
          else players.set((m.new as LivePlayer).id, m.new as LivePlayer);
          emitPlayers();
        })
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'events', filter: `game_code=eq.${code}` }, (m) => {
          const e = m.new as LiveEvent;
          if (seenEvents.has(e.id)) return;
          seenEvents.add(e.id);
          w.event?.(e);
        })
        .subscribe();

      // Safety net: realtime can drop on school Wi-Fi, so re-read every few seconds.
      const poll = setInterval(() => void load().catch(() => {}), 4000);
      return () => {
        clearInterval(poll);
        void db.removeChannel(channel);
      };
    },
  };
  return api;
}
