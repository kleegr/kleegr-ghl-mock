/**
 * THE CAMERA AND THE ONE MIND (src/mind). Only while the mind leads (`?mind`); the old way has versions/quiet/hello.ts and the first half of snap-talk.ts for it. No camera: nothing of this happens, and nothing else is different.
 *   somebody stops, somebody's gone   stops.ts: `mind.someone()` says hello, `Alone.next()` ends the visit, for everybody at once
 *   every sentence he says            begins the pictures, stops them ("no pictures"), looks for his badge when somebody says the word
 *   what it knows about the camera    one line into its head when the talk opens, and again when that changes, so that its answer to "are you recording me?" is true
 * What's best of him lies with the email the whole time (snap-talk.ts, modules/after): whoever ends the visit has it there.
 */
import { hears, lead, state } from '@/agents/mind';
import { Alone, useAlone } from '@/frame/alone';
import { useFrame } from '@/frame/parts';
import { see, TELLS } from './index';
import { stops as wantsNone } from './snaps';
import { STOPS } from './watch';
import { Stops } from './stops';

const now = () => performance.now(), empty = () => { const m = useAlone.getState().mode; return m === 'empty' || m === 'plays'; };
/** SHOW's switch behind the logo: "Says hello by itself". */ const may = () => { try { return localStorage.getItem('kl.hello') !== '0'; } catch { return true; } };
/** Somebody stands there and looks over, long enough. */ const stands = () => see.camera === 'on' && see.watch.all.some((p) => !p.old && p.stood && now() - p.stood >= STOPS && p.front > 0.55 && now() - p.seen < 1500);
/** When he said something the last time: then a picture of him right now is one of him talking. */ export const heard = { at: -1e9 };
export function leads(): () => void {
  const stop = new Stops({ now, may, empty, sees: () => see.camera === 'on', here: () => see.here, stands, state: () => state() ?? 'off', signs: () => useFrame.getState().signs, hello: () => { Alone.here(); lead()?.someone?.(); }, over: () => Alone.next() });
  const kept = () => !(globalThis as { klNoKeep?: boolean }).klNoKeep, begins = () => { if (lead() && kept()) see.snaps.with(); };
  let told = '', was = 'off', n = 0, off = 0;
  const t = setInterval(() => {
    const is = state(); if (is === undefined) { was = 'off'; return; } stop.tick(); /* the father after his child: a moment ago it was still nobody's */ if (now() - heard.at < 1500 && see.snaps.is === 'rest') begins(); see.busy(is !== 'off' && (now() - heard.at < 15_000 || (see.here && is !== 'listens')) /* what it says into an empty hall is no talk */, true);
    if (is === 'off' || is === 'opens') { was = 'off'; return; } if (was === 'off') { was = is; n = 0; told = see.camera === 'on' ? '' : TELLS.off; } if (n++ % 5) return; const w = see.tells(); if (w === told) { off = 0; return; } /* it blinks for a moment: that's no news */ if (w === TELLS.off && off++ < 6) return; off = 0; told = w; lead()?.note?.(w);
  }, 200);
  const ears = hears(({ who, text }) => { if (/\b(?:badge|name ?tag)\b/i.test(text)) see.snaps.seeks(); if (who !== 'he') return; heard.at = now(); stop.does(); if (wantsNone(text)) { see.snaps.no(); return; } begins(); });
  const camera = see.on((e) => { if (!lead()) return; if (e.is === 'came') stop.came(); else if (e.is === 'left') stop.gone(); }), alone = useAlone.subscribe(() => { if (empty()) { stop.fresh(); heard.at = -1e9; } });
  const touch = (e: Event) => { if (lead() && (e.isTrusted || 'klCamera' in globalThis)) stop.does(); }; for (const x of ['pointerdown', 'keydown']) addEventListener(x, touch, true); // the pictures begin with it too: snap-talk.ts
  return () => { clearInterval(t); ears(); camera(); alone(); for (const x of ['pointerdown', 'keydown']) removeEventListener(x, touch, true); };
}
