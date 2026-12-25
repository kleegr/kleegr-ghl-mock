/**
 * Idea 4: what the one big button does right now. One press shows a pile of work, the next press does all of it, and so on; nothing else is needed and nothing is asked.
 *   first   nobody pressed yet: the real Dashboard above, "press me"
 *   wait    a pile stands there, and above is the page where it can be seen
 *   works   he pressed: it happens
 *   done    it's gone; a moment later what comes of it (somebody pays)
 *   end     no pile is left
 * As long as somebody is there nothing goes on by itself. When nobody is there it plays by itself, one business after the other, without a sound, and the first touch stops it where it is.
 */
import { create } from 'zustand';
import { changes, picture, undo } from '@/assistant/back';
import { HOME_PLAN } from '@/data/business';
import { click, ping, sound } from '@/people/sound';
import { openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { demo, page } from '../shared';
import { piles, type Line, type Pile } from './piles';

export type Phase = 'first' | 'wait' | 'works' | 'done' | 'end';
interface State { phase: Phase; line: Line; pile?: Pile; /** Counts the presses that did something: the rings around the button begin anew. */ hit: number; /** The button goes down by itself. */ down: boolean }
const FIRST: Line = ["a whole day's work.", 'one press.'], END: Line = ['nothing left to do.', 'go home.'];
export const useBig = create<State>(() => ({ phase: 'first', line: FIRST, hit: 0, down: false }));
const set = useBig.setState, get = useBig.getState, S = useStore.getState, rest = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** How long it takes until everything counts as done: the eye needs that much. */
export const WORKS = 1000;
let turn = 0, solved = new Set<string>(), seen = new Set<string>(), was: ReturnType<typeof picture> | null = null;

/** What the voice says too, when it's on (visit/leads.ts, SALES). Nothing otherwise. */
const tell = (l: Line) => { try { (window as unknown as { klLeads?: { tell?: (x: string, next: null) => void } }).klLeads?.tell?.(l.join(' '), null); } catch { /* it isn't there yet */ } };
function next() {
  turn++; was = null; const l = piles().filter((x) => !solved.has(x.key)); let p = l.find((x) => !seen.has(x.key)); if (!p && l.length) { seen.clear(); p = l[0]; }
  if (!p) { set({ phase: 'end', line: END, pile: undefined }); page('/'); return; }
  seen.add(p.key); set({ phase: 'wait', pile: p, line: p.line }); page(p.page); tell(p.line);
}
async function does() {
  const p = get().pile; if (!p) return; const my = ++turn; was = picture(S()); set((s) => ({ phase: 'works', hit: s.hit + 1 })); const [r] = await Promise.all([p.go().catch(() => undefined), rest(WORKS)]); if (my !== turn) return;
  if (!r) { solved.add(p.key); next(); return; } // it didn't work: nothing is said that isn't true, the next one stands there
  solved.add(p.key); set({ phase: 'done', line: r.line }); page(r.page); ping(); tell(r.line); if (!p.then) return;
  await rest(3200); if (my !== turn) return; const t = await p.then().catch(() => undefined); if (my !== turn || !t) return; if (t.page) page(t.page); set({ line: t.line }); ping(); tell(t.line);
}
export const big = {
  press() { const { phase } = get(); if (phase === 'works') return; click(); if (phase === 'wait') void does(); else if (phase === 'end') demo(); else next(); },
  /** Not this one: the next pile, without doing it. */
  other() { click(); next(); },
  /** Everything stands again as it did before he pressed. */
  back() { const p = get().pile; if (!was || !p || get().phase !== 'done') return; click(); turn++; useStore.setState(undo(changes(was, S()), S())); was = null; solved.delete(p.key); set({ phase: 'wait', line: p.line }); page(p.page); },
  /** Another business stands there now, whoever opened it: his finger or his word. Or it's all empty again. */
  fresh() { turn++; solved = new Set(); seen = new Set(); was = null; if (S().plan === HOME_PLAN) set({ phase: 'first', line: FIRST, pile: undefined, down: false }); else next(); },
};

/** Nobody is there: the button presses itself. The two strongest piles of one business, then another business. */
const SHOWS = ['electricians', 'mortgage', 'home-services', 'medical-dental', 'construction', 'retail'];
export function alone(): () => void {
  let on = true, at = 0; const loud = sound.on, goes = async (ms: number) => { await rest(ms); return on; };
  void (async () => {
    if (!(await goes(6500))) return; sound.on = false;
    for (;;) {
      openIndustry(SHOWS[at++ % SHOWS.length]); if (!(await goes(3600))) return;
      for (let i = 0; i < 2; i++) { if (get().phase !== 'wait') break; set({ down: true }); await rest(170); set({ down: false }); if (!on) return; void does(); if (!(await goes(get().pile?.then ? 8600 : 5200))) return; if (i === 0) { next(); if (!(await goes(3400))) return; } }
    }
  })();
  return () => { on = false; sound.on = loud; set({ down: false }); };
}
if (typeof window !== 'undefined') Object.assign(window, { klBig: big });
