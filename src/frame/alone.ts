/**
 * Who stands in front of the tall screen, from the first touch to the next one. (Chaim, Dec 24, 9:07 PM: "It should be a blank screen."; NEW-START.md)
 *   empty   nobody there: only "Tell me what you want." and three wants, eight seconds
 *   plays   then one small story builds itself out of three pieces, about 25 seconds, and it's empty again. Every second time the other one
 *   his     the first touch or the first word ends it at once, and the screen is his
 *   asks    thirty seconds nothing: "Still there?", ten more, and it's empty for the next one: nothing the last one did, said or typed is left
 * A finger that takes over the story only ends it: what lay under it is gone by then. On the empty screen the first touch counts right away.
 */
import { create } from 'zustand';
import { picked } from '@/canvas/Canvas';
import { canvas, goQuiet, useCanvas } from '@/canvas/state';
import { Hand } from '@/assistant/hand';
import { closing } from '@/modules/close';
import { useCall } from '@/people/call';
import { answersWith, useLive } from '@/people/live';
import { people } from '@/people/think';
import { useStore } from '@/store/useStore';
import { atOnce } from '@/utils/atOnce';
import { useVisit, visit } from '@/visit';
import { touch } from '@/visit/touch';
import { useFrame } from './parts';

export const EMPTY = 8, ASK = 30, GONE = 10;
export type Mode = 'off' | 'empty' | 'plays' | 'his' | 'asks';
export const useAlone = create<{ mode: Mode; /** Seconds until it's empty. */ left: number }>(() => ({ mode: 'off', left: 0 }));
const set = useAlone.setState, get = useAlone.getState, S = useStore.getState, now = () => performance.now();
/** Nobody is there: a new version may come in now. */
export const nobody = () => get().mode === 'empty' || get().mode === 'plays';

interface Voice { get(): { state: string; call: string; guest: string }; next(): void }
const voice = () => (typeof window === 'undefined' ? undefined : (window as unknown as { klTalk?: Voice }).klTalk), talks = () => { const v = voice()?.get(); return !!v && (v.state !== 'rest' || !!v.call || !!v.guest); };
/** The voice leads the visit (visit/leads.ts): then the empty screen is its own. */
const lead = () => (typeof window === 'undefined' ? undefined : (window as unknown as { klLeads?: { on: boolean; begin(): void } }).klLeads);
let since = now(), began = 0, turn = 0, swallow = false, mine = false;

/** Nothing of whoever was there is left: his business and what he did in it, his words, his call, what he typed for the free demo. */
function wipe() {
  turn++; visit.end(); people.ready = false; Hand.rest(); answersWith.clear(); useCall.setState({ call: null, last: null }); useLive.getState().hide(); useLive.setState({ stage: false, typing: {}, sheet: {}, crowd: null }); closing.forget(); useFrame.setState({ signs: false });
  atOnce(() => { S().resetDemo(); useStore.setState({ toasts: [] }); goQuiet('/'); }); canvas.on();
  const l = lead(); if (l?.on) l.begin(); else touch.empty();
}
/** Empty, and the eight seconds begin. */
function waits() { wipe(); since = now(); swallow = false; set({ mode: 'empty', left: 0 }); }
/** Three pieces, no word of ours (visit/index.ts). What it needs on the way is made up and stays quiet. */
async function story() { const my = ++turn; began = now(); set({ mode: 'plays' }); useLive.setState({ stage: true }); await visit.story().catch(() => undefined); if (my === turn) waits(); }

/** His finger or a key, before anything on the page hears it. */
function touched(e: Event) {
  if (!e.isTrusted) return; since = now(); if (e.type === 'pointerdown') swallow = false; /* the last one's click may never have come: what lay under it was gone */ const m = get().mode; if (m === 'off' || m === 'his') return;
  if (m === 'empty') { set({ mode: 'his' }); return; }
  // the story began in this very second: he saw what he wants and pressed it, so it counts
  const early = m === 'plays' && now() - began < 1000 && e.type === 'pointerdown' ? (e as PointerEvent) : null; if (early) setTimeout(() => { const say = document.elementsFromPoint(early.clientX, early.clientY).map((x) => x.closest('.cv-pick')).find(Boolean)?.textContent; if (say && get().mode === 'his') picked.on(say); }, 120);
  if (m === 'plays') { wipe(); if ((e.target as Element | null)?.closest?.('#kl-ai .orb')) { set({ mode: 'his', left: 0 }); return; } /* the ball itself: the story ends and she starts, in one press (CHECK 206) */ }
  set({ mode: 'his', left: 0 }); swallow = e.type === 'pointerdown'; e.preventDefault(); e.stopImmediatePropagation();
}
/** The rest of the touch that ended the story, or said "yes, I'm here": it presses nothing. */
function after(e: Event) { if (!e.isTrusted || !swallow) return; if (e.type === 'click') swallow = false; e.preventDefault(); e.stopImmediatePropagation(); }

let stop: (() => void) | null = null;
export const Alone = {
  /** From now on this screen looks after itself. */
  begin() {
    if (stop && get().mode !== 'off') return; // it does already: whoever is there keeps what he has
    if (!stop && typeof window !== 'undefined') {
      const first = ['pointerdown', 'keydown', 'wheel'], rests = ['pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend']; first.forEach((n) => addEventListener(n, touched, { capture: true, passive: false })); rests.forEach((n) => addEventListener(n, after, { capture: true, passive: false })); const t = setInterval(tick, 500);
      stop = () => { clearInterval(t); first.forEach((n) => removeEventListener(n, touched, true)); rests.forEach((n) => removeEventListener(n, after, true)); stop = null; };
    }
    touch.on(() => void closing.open()); Alone.next();
  },
  /** Empty, for the next one. */
  next() { mine = true; voice()?.next(); mine = false; waits(); },
  /** Somebody else made it fresh (the voice, or the small arrow on top): then it's empty here too. */
  fresh() { if (get().mode !== 'off' && !mine) waits(); },
  /** Nothing built, nothing typed: nothing to ask before it starts over. */
  plain: () => get().mode !== 'off' && !useCanvas.getState().stands.length && !useCanvas.getState().whole && !useCanvas.getState().mine && !useVisit.getState().on && !useFrame.getState().signs,
  end() { stop?.(); turn++; set({ mode: 'off' }); },
};
function tick() {
  const m = get().mode; if (m === 'off') return;
  const call = useCall.getState().call; if (talks() || (call && call.state !== 'over')) { since = now(); if (m === 'plays') wipe(); if (m !== 'his') set({ mode: 'his', left: 0 }); return; }
  const idle = (now() - since) / 1000;
  if (m === 'empty' && idle > EMPTY) void story();
  else if (m === 'plays' && idle > EMPTY + 90) waits(); // a story that hangs gives way to the next one
  else if (m === 'his' && idle > ASK && Alone.plain()) waits(); // nothing stands there: nothing to ask, the small story goes on
  else if (m === 'his' && idle > (useVisit.getState().busy ? 2 * ASK : ASK)) { /* while something comes by itself he only looks */ since = now(); set({ mode: 'asks', left: GONE }); }
  else if (m === 'asks') { const left = Math.ceil(GONE - idle); if (left <= 0) Alone.next(); else if (left !== get().left) set({ left }); }
}
if (typeof window !== 'undefined') Object.assign(window, { kleegrAlone: Alone, kleegrAloneNow: get });
