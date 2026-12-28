/**
 * IT SAYS HELLO FIRST (Chaim, Dec 27, 3:20 PM: "2", it says hello out loud when somebody comes close). Only on the tall screen at the show, and only with a camera there: without one the first touch says hello, as always.
 *   Somebody stands there and looks at the glass for STANDS seconds: the big words say hello, the face looks at him, the voice says it out loud (assistant/him.ts, came) and listens at once. Whoever only walks by moves nothing.
 *   A crowd gets one hello. Nobody answers for WAITS seconds: it's quiet again, and the same one isn't greeted a second time (see/watch.ts remembers the spot, never a face).
 *   He answers, writes or touches: his visit goes on like any other. The camera sees nobody any more for GONE seconds, and nobody talked or touched: it's empty for the next one.
 * To switch it off in one place: hold the logo for five seconds, "Says hello by itself" (booth/WayOut.tsx), or localStorage 'kl.hello' = '0'. For when the hall is too loud, or two screens talk at each other.
 */
import { create } from 'zustand';
import { him } from '@/assistant/him';
import type { Talk } from '@/assistant/talk';
import { booth } from '@/booth/flag';
import { Alone, useAlone } from '@/frame/alone';
import { useFrame } from '@/frame/parts';
import { light } from '@/light';
import { see } from '@/see';
import { lead } from '@/agents/mind';

export const STANDS = 2, WAITS = 8, GONE = 45;
const KEY = 'kl.hello', now = () => performance.now(), talk = () => (window as unknown as { klTalk?: Talk }).klTalk;
export const useHello = create<{ /** It just said hello, and waits for him. */ on: boolean; /** The switch for our own people. */ may: boolean }>()(() => ({ on: false, may: (() => { try { return localStorage.getItem(KEY) !== '0'; } catch { return true; } })() }));
export const mayGreet = (may: boolean): void => { try { if (may) localStorage.removeItem(KEY); else localStorage.setItem(KEY, '0'); } catch { /* until the page is closed */ } useHello.setState({ may }); if (!may) quiet(); };
const get = useHello.getState, set = useHello.setState;
let at = 0, spoke = 0, finger = -1e9, wants = false, many = false, left = 0;
/** It said hello and nobody wanted anything: as if nothing had been. */
function quiet(): void { if (!get().on) return; set({ on: false }); him.log('hello: nobody answered'); Alone.next(); }
/** Somebody stands there and looks over, long enough. */
const stands = (): boolean => { const t = now(); return see.watch.all.some((p) => !p.old && p.stood && t - p.stood >= STANDS * 1000 && p.front > 0.55 && t - p.seen < 900); };
function greets(): void { wants = false; if (lead() /* the one mind says it (src/see/mind.ts) */ || !get().may || !booth() || get().on || useAlone.getState().mode !== 'empty') return; at = spoke = now(); set({ on: true }); Alone.here(); light.look('you', WAITS + 2); him.log('hello: somebody stands there', many ? 'many' : 'one'); him.came(many); }
function tick(): void {
  if (lead()) { wants = false; left = 0; return; }
  if (wants) { if (!see.here) wants = false; else if (stands()) greets(); }
  const x = talk()?.times, t = now(); if (get().on) { if (/^(?:greets|opens|talks)$/.test(him.at.is)) spoke = t; /* he answered, wrote or touched: it's his visit now */ if ((x && Math.max(x.he, x.finger) > at) || finger > at || him.at.heard || him.at.is === 'hears') { set({ on: false }); return; } if (t - spoke > WAITS * 1000) quiet(); return; }
  if (left && see.camera === 'on') { if (see.here) left = 0; else if (t - Math.max(left, finger, x?.he ?? 0, x?.you ?? 0) > GONE * 1000 && useAlone.getState().mode === 'his' && !useFrame.getState().signs) { left = 0; Alone.next(); } }
}
/** Runs as long as the page is there. */
export function hellos(): () => void {
  const touch = (e: Event) => { if (e.isTrusted) finger = now(); }, off = see.on((e) => { if (e.is === 'came') { wants = true; many = e.many; left = 0; } else if (e.is === 'left') { wants = false; left = now(); quiet(); } }), t = setInterval(tick, 150); for (const n of ['pointerdown', 'keydown']) addEventListener(n, touch, true);
  return () => { off(); clearInterval(t); for (const n of ['pointerdown', 'keydown']) removeEventListener(n, touch, true); };
}
/** Where the one stands who's looked at: nobody's eyes follow somebody who only walks by. */
export const whom = () => (get().on || useAlone.getState().mode !== 'empty' ? see.eyes() : null);
if (typeof window !== 'undefined') Object.assign(window, { klHello: { state: useHello, may: mayGreet, now: (m = false) => { many = m; greets(); } } });
