import type { Backend, ChestResult, LiveEvent, LiveGame, LivePlayer, SubmitResult } from './backend';
import { sortPlayers } from './backend';

/** Everything a student's device knows about the live game it joined. */
export class PlayerSession {
  game: LiveGame | null = null;
  players: LivePlayer[] = [];
  private listeners = new Set<() => void>();
  private eventListeners = new Set<(e: LiveEvent) => void>();
  private unwatch: (() => void) | null = null;
  /** Submissions go one at a time, in order (the server rejects out-of-order answers). */
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    readonly backend: Backend,
    readonly code: string,
    readonly id: string,
    readonly token: string,
    readonly nickname: string,
  ) {}

  async start() {
    this.unwatch = await this.backend.watch(this.code, {
      game: (g) => {
        this.game = g;
        this.emit();
      },
      players: (list) => {
        this.players = list;
        this.emit();
      },
      event: (e) => this.eventListeners.forEach((l) => l(e)),
    });
  }

  private cleanups: (() => void)[] = [];

  /** Runs `fn` when the session stops (leaving the game). */
  onStop(fn: () => void) {
    this.cleanups.push(fn);
  }

  stop() {
    this.cleanups.splice(0).forEach((fn) => fn());
    this.unwatch?.();
    this.unwatch = null;
    this.listeners.clear();
    this.eventListeners.clear();
  }

  private emit() {
    this.listeners.forEach((l) => l());
  }

  /** Re-run `fn` whenever the game or players change. Returns an unsubscribe function. */
  onChange(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  onEvent(fn: (e: LiveEvent) => void): () => void {
    this.eventListeners.add(fn);
    return () => this.eventListeners.delete(fn);
  }

  me(): LivePlayer | undefined {
    return this.players.find((p) => p.id === this.id);
  }

  nick(id: string | null): string {
    return this.players.find((p) => p.id === id)?.nickname ?? 'Alguien';
  }

  rank(): number {
    return sortPlayers(this.players).findIndex((p) => p.id === this.id) + 1;
  }

  /** When the game ends, in this device's clock (null before it starts). */
  endsAt(): number | null {
    return this.game?.ends_at ? Date.parse(this.game.ends_at) - this.backend.offset : null;
  }

  isOver(): boolean {
    const end = this.endsAt();
    return this.game?.status === 'ended' || (end !== null && Date.now() >= end);
  }

  submit(stop: number, healthy: boolean, elapsedMs: number): Promise<SubmitResult> {
    const run = this.queue
      .then(() => this.backend.submitAnswer(this.id, this.token, stop, healthy, elapsedMs))
      .then((r) => {
        // Don't wait for realtime to show our own new score and effects.
        const me = this.me();
        if (me) Object.assign(me, { score: r.score, effects: r.effects, answered: stop + 1, finished: r.finished });
        this.emit();
        return r;
      });
    this.queue = run.catch(() => {});
    return run;
  }

  openChest(card: number): Promise<ChestResult> {
    const run = this.queue
      .then(() => this.backend.openChest(this.id, this.token, card))
      .then((r) => {
        const me = this.me();
        if (me) me.score = r.score;
        this.emit();
        return r;
      });
    this.queue = run.catch(() => {});
    return run;
  }
}
