/**
 * Who stands in front of the tall screen, from the first touch to the next one. (Chaim, Dec 24, 9:07 PM: "It should be a blank screen."; NEW-START.md)
 *   empty   nobody there: the real Kleegr on its Dashboard, and "Talk to me" (his word, Dec 25, 1:42 PM). It waits
 *   plays   a small story by itself: only when somebody asks for it (kleegrAlone), not by itself any more
 *   his     the first touch or the first word ends it at once, and the screen is his
 *   asks    only while he signs up: thirty seconds nothing, "Still there?", ten more, and it's empty for the next one: nothing the last one did, said or typed is left.
 *           On the one page that holds only once his number stands in the field. The last page itself opens by itself, and he takes his phone out and scans: it has as long as his Kleegr, and nothing ever lies on the code (Dec 27)
 *           Everywhere else nobody is asked anything and nothing lies over Kleegr (EASY, Dec 25: whoever only looked for half a minute got his picture covered): QUIET seconds, and it's empty.
 *           As long as something of his own still goes by itself (Alone.shows) he looks, and isn't gone.
 *           The thirty begin when what comes by itself is through, not at his last press. "Still there?" catches nothing: his press means yes, and does what he pressed
 * A finger that takes over the story only ends it: what lay under it is gone by then. On the empty screen the first touch counts right away.
 */
import { create } from 'zustand';
import { canvas, goQuiet, useCanvas } from '@/canvas/state';
import { system } from '@/canvas/system';
import { Hand } from '@/assistant/hand';
import { closing } from '@/modules/close';
import { hangUp, onlyShown, useCall } from '@/people/call';
import { answersWith, useLive } from '@/people/live';
import { people } from '@/people/think';
import { HOME_PLAN } from '@/data/business';
import { useStore } from '@/store/useStore';
import { atOnce } from '@/utils/atOnce';
import { useVisit, visit } from '@/visit';
import { touch } from '@/visit/touch';
import { stage } from '@/shows/stage';
import { useDirector } from '@/director/director';
import { useFrame } from './parts';
import { one } from '@/one';

/** COMES: longer than that nothing comes by itself, then it hangs. */
export const EMPTY = 8, ASK = 30, GONE = 10, COMES = 150, QUIET = one ? 100 /* then one quiet line asks whether he's still there (LAST seconds), and only then it's empty: he may look at his Kleegr, or talk with his partner about it */ : 50, LAST = 20;
export type Mode = 'off' | 'empty' | 'plays' | 'his' | 'asks';
export const useAlone = create<{ mode: Mode; /** Seconds until it's empty. */ left: number }>(() => ({ mode: 'off', left: 0 }));
const set = useAlone.setState, get = useAlone.getState, S = useStore.getState, now = () => performance.now();
/** Nobody is there: a new version may come in now. */
export const nobody = () => get().mode === 'empty' || get().mode === 'plays';

interface Voice { get(): { state: string; call: string; guest: string }; next(): void; line?: { on: boolean; paper?: boolean } }
const voice = () => (typeof window === 'undefined' ? undefined : (window as unknown as { klTalk?: Voice }).klTalk), talks = () => { const v = voice()?.get(); return !!v && ((v.state !== 'rest' && !voice()?.line?.paper /* without a voice nobody talks: his finger and his keys count */) || !!v.call || !!v.guest); };
/** The voice leads the visit (visit/leads.ts): then the empty screen is its own. */
const lead = () => (typeof window === 'undefined' ? undefined : (window as unknown as { klLeads?: { on: boolean; begun: boolean; begin(): void } }).klLeads);
let since = now(), finger = now(), turn = 0, swallow = false, mine = false;

/** The page just opened and nobody did anything yet: making it all fresh once more would only cost a slow screen its first second. */
const born = S(), asBorn = () => { const s = S(); return !s.visitor && (Object.keys(born) as (keyof typeof born)[]).every((k) => !Array.isArray(born[k]) || k === 'toasts' || s[k] === born[k]) && s.plan === born.plan; };
/** Nothing of whoever was there is left: his business and what he did in it, his words, his call, what he typed for the free demo. */
function wipe() {
  turn++; visit.end(); people.ready = false; Hand.rest(); answersWith.clear(); useCall.setState({ call: null, last: null }); useLive.getState().hide(); useLive.setState({ stage: false, typing: {}, sheet: {}, crowd: null }); closing.forget(); useFrame.setState({ signs: false });
  atOnce(() => { if (!asBorn()) S().resetDemo(); useStore.setState({ toasts: [] }); goQuiet('/'); }); canvas.clear(); canvas.on();
  const l = lead(); if (l?.on) l.begin(); else touch.empty();
}
/** Empty, and the eight seconds begin. */
function waits() { wipe(); since = now(); swallow = false; set({ mode: 'empty', left: 0 }); }
/** Three pieces, no word of ours (visit/index.ts). What it needs on the way is made up and stays quiet. */
async function story() { const my = ++turn; set({ mode: 'plays' }); useLive.setState({ stage: true }); await visit.story().catch(() => undefined); if (my === turn) waits(); }

/** His finger or a key, before anything on the page hears it. */
function touched(e: Event) {
  if (!e.isTrusted) return; since = finger = now(); if (e.type === 'pointerdown') swallow = false; /* the last one's click may never have come: what lay under it was gone */ const m = get().mode; if (m === 'off' || m === 'his') return;
  if (m !== 'plays') { set({ mode: 'his', left: 0 }); return; } // on the empty screen, and under "Still there?": it counts for what he pressed
  // the ball: the story ends and she starts, in one press (CHECK 206). And one of the wants: the story had begun, but nothing of it stood there yet, he still saw the empty screen
  const counts = !!(e.target as Element | null)?.closest?.('#kl-ai .orb, .cv-pick, [data-tour="frame.more"]'); wipe(); if (counts) { set({ mode: 'his', left: 0 }); return; }
  set({ mode: 'his', left: 0 }); swallow = e.type === 'pointerdown'; e.preventDefault(); e.stopImmediatePropagation();
}
/** The rest of the touch that ended the story: it presses nothing. */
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
    if (lead()?.on && lead()!.begun) { since = finger = now(); set({ mode: 'his', left: 0 }); return; } // he was faster than the page: what he pressed stays
    touch.on(() => void closing.open()); Alone.next();
  },
  /** Empty, for the next one. */
  next() { mine = true; voice()?.next(); mine = false; waits(); },
  /** Somebody else made it fresh (the voice, or the small arrow on top): then it's empty here too. */
  fresh() { if (get().mode !== 'off' && !mine) waits(); },
  /** He pressed on the first screen before the page was there (src/start.tsx). */
  here() { since = finger = now(); if (get().mode === 'empty') set({ mode: 'his', left: 0 }); },
  /** Nothing built, nothing typed: nothing to ask before it starts over. */
  plain: () => get().mode !== 'off' && !useCanvas.getState().stands.length && !useCanvas.getState().whole && !useCanvas.getState().mine && !useVisit.getState().on && !useFrame.getState().signs && S().plan === HOME_PLAN /* his own business stands there already */,
  end() { stop?.(); turn++; set({ mode: 'off' }); },
  /** What stands under the desktop says here that it still goes on by itself (low/one/goes.ts). */
  shows: (): boolean => false,
};
/** A call in which nobody says or presses anything any more: he walked away in the middle of it, and the next one would find it still open. */
const SILENT = 60; let line = '', lineAt = 0;
/** A part of the show plays (the tour, the building): he watches, and has nothing to press. */
const acts = () => { const s = useDirector.getState(); return s.state === 'plays' && !!s.act && s.act !== 'idle'; };
/** His number stands there, and he's gone: that has to go soon. */
const typed = () => !!document.querySelector<HTMLInputElement>('[data-tour="close.page"] [data-private]')?.value;
function tick() {
  const m = get().mode; if (m === 'off') return;
  { const c = useCall.getState().call, l = c && c.state !== 'over' && !onlyShown(c) ? `${c.id} ${c.state} ${c.lines.length} ${c.now?.text.length ?? 0}` : ''; if (l !== line) { line = l; lineAt = now(); } else if (l && now() - Math.max(lineAt, finger) > SILENT * 1000) { line = ''; since = now(); hangUp(); return; } }
  const call = useCall.getState().call; if (talks() || (call && call.state !== 'over' && !onlyShown(call))) { since = now(); if (m === 'plays') wipe(); if (m !== 'his') set({ mode: 'his', left: 0 }); return; }
  if (m === 'his' && (useVisit.getState().busy || Alone.shows() || acts() || stage.on /* he's showing something, and nobody presses while he looks */) && now() - finger < (one ? 3 : 1) * COMES * 1000) since = now(); // something comes by itself: he looks. Only when it stands there his thirty seconds begin
  const idle = (now() - since) / 1000, soon = useFrame.getState().signs && (!one || typed());
  if (m === 'plays' && idle > EMPTY + 90) waits(); // a story that hangs gives way to the next one
  else if (m === 'his' && !one && idle > ASK && Alone.plain()) waits(); // nothing stands there: nothing to ask, the small story goes on
  else if (m === 'his' && !soon) { if (idle > QUIET) { if (one && !Alone.plain()) { since = now(); set({ mode: 'asks', left: LAST }); } else Alone.next(); } }
  else if (m === 'his' && idle > ASK) { since = now(); set({ mode: 'asks', left: GONE }); }
  else if (m === 'asks') { const left = Math.ceil((one && !soon ? LAST : GONE) - idle); if (left <= 0) Alone.next(); else if (left !== get().left) set({ left }); }
}
if (typeof window !== 'undefined') Object.assign(window, { kleegrAlone: Alone, kleegrAloneNow: get });
