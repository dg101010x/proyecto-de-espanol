import type { App } from '../app';
import { clearToasts, toast } from '../ui/toast';
import { mountMuteButton, sfx } from '../ui/sfx';
import { hitLine } from './cards';
import type { PlayerSession } from './session';

/** Wires a joined session into the app: sabotage pop-ups and the end-of-game jump to the podium. */
export function attachLive(app: App, session: PlayerSession): void {
  app.state.live = session;
  const offEvent = session.onEvent((e) => {
    if (e.target_id !== session.id) return;
    const line = hitLine(e.kind, session.nick(e.actor_id), e.amount ?? 0);
    if (!line) return;
    if (e.kind === 'blocked') {
      toast(line, 'good');
      sfx.pop();
    } else {
      toast(line, 'bad', undefined, 'is-hacked');
      sfx.buzz();
    }
  });
  const offMute = mountMuteButton();
  const check = () => {
    if (session.isOver() && ['lobby', 'stop', 'wait'].includes(app.state.screen)) app.go('podium');
  };
  const offChange = session.onChange(check);
  const iv = setInterval(check, 500);
  session.onStop(() => {
    offEvent();
    offChange();
    offMute();
    clearInterval(iv);
  });
}

/** Leaves the live game and returns this device to solo mode. */
export function leaveLive(app: App): void {
  app.state.live?.stop();
  app.state.live = null;
  clearToasts();
}
