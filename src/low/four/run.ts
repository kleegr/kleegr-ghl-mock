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
import { Alone } from '@/frame/alone';
import { openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { leans } from '@/visit/leans';
import type { Place } from '@/visit/walk.hears';
import { demo, page } from '../shared';
import { pace, piles, type Line, type Pair, type Pile } from './piles';

export type Phase = 'first' | 'wait' | 'works' | 'done' | 'end';
interface State { phase: Phase; line: Line; pile?: Pile; /** While it works: one of them, what he wants and what he gets. */ pair?: Pair | null; /** How many of the pile are gone. */ gone: number; /** Counts the presses that did something: the rings around the button begin anew. */ hit: number; /** The button goes down by itself. */ down: boolean }
const FIRST: Line = ["a whole day's work.", 'one press.'], END: Line = ['nothing left to do.', 'go home.'];
export const useBig = create<State>(() => ({ phase: 'first', line: FIRST, gone: 0, hit: 0, down: false }));
const set = useBig.setState, get = useBig.getState, S = useStore.getState, rest = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const ABOUT: Record<string, Place> = { bills: 'bill', owe: 'owe', sick: 'sick', waiting: 'talk', stuck: 'stand', ready: 'own', quotes: 'price', prices: 'price', stars: 'stars', papers: 'paper', head: 'helper' };
let at = -1, turn = 0, solved = new Set<string>(), seen = new Set<string>(), was: ReturnType<typeof picture> | null = null;

/** What the voice says too, when it's on (visit/leads.ts, SALES). Nothing otherwise. */
const tell = (l: Line) => { try { (window as unknown as { klLeads?: { tell?: (x: string, next: null) => void } }).klLeads?.tell?.(l.join(' '), null); } catch { /* it isn't there yet */ } };
function next() {
  turn++; was = null; const l = leans.order(piles().filter((x) => !solved.has(x.key)), (x) => ABOUT[x.key]); /* what he opened or said himself comes first (visit/leans.ts), else the best one */ let p = l.find((x) => !seen.has(x.key)); if (!p && l.length) { seen.clear(); p = l[0]; }
  if (!p) { set({ phase: 'end', line: END, pile: undefined }); page('/'); return; }
  seen.add(p.key); set({ phase: 'wait', pile: p, line: p.line, gone: 0 }); p.show(); tell(p.line);
}
async function does() {
  const p = get().pile; if (!p) return; const my = ++turn; was = picture(S()); pace.hurry = false; set((s) => ({ phase: 'works', gone: 0, pair: null, hit: s.hit + 1 })); const [r] = await Promise.all([p.go((gone) => { if (my === turn) set({ gone }); }, (pair) => { if (my === turn) set({ pair }); }).catch(() => undefined), rest(900)]); if (my !== turn) return; set({ pair: null });
  if (!r) { solved.add(p.key); next(); return; } // it didn't work: nothing is said that isn't true, the next one stands there
  solved.add(p.key); at = performance.now(); set({ phase: 'done', line: r }); ping(); tell(r); if (!p.then) return;
  await rest(2600); if (my !== turn) return; const t = await p.then().catch(() => undefined); if (my !== turn || !t) return; set({ line: t }); ping(); tell(t);
}
export const big = {
  press() { const { phase } = get(); if (phase === 'works') { pace.hurry = true; return; } /* he doesn't want to wait: the rest goes at once */ click(); if (phase === 'wait') void does(); else if (phase === 'end') demo(); else next(); },
  /** Not this one: the next pile, without doing it. */
  other() { click(); next(); },
  /** He told what bothers him, and there's a pile of just that (visit/ideas.ts): it stands there now, and his next press does it. */
  bring(keys: string[]): boolean { if (get().phase === 'works') return false; const l = piles().filter((x) => !solved.has(x.key)), p = keys.map((k) => l.find((x) => x.key === k)).find(Boolean); if (!p) return false; turn++; was = null; seen.add(p.key); set({ phase: 'wait', pile: p, line: p.line, gone: 0, pair: null }); p.show(); tell(p.line); return true; },
  /** Everything stands again as it did before he pressed. */
  back(): boolean { const p = get().pile; if (!was || !p || get().phase !== 'done') return false; click(); turn++; useStore.setState(undo(changes(was, S()), S())); was = null; solved.delete(p.key); set({ phase: 'wait', line: p.line, gone: 0 }); p.show(); return true; },
  /** When a pile was gone last, as long as it can still come back. */
  did(): number { return was && get().phase === 'done' ? at : -1; },
  /** Nobody's there any more: the first picture again, nothing of what he did can be pressed or undone. */
  leaves() { if (get().phase === 'first') return; turn++; pace.hurry = true; solved = new Set(); seen = new Set(); was = null; set({ phase: 'first', line: FIRST, pile: undefined, pair: null, gone: 0, down: false }); },
  /** Another business stands there now, whoever opened it: his finger or his word. Or it's all empty again. */
  fresh() { turn++; pace.hurry = true; /* what still runs for the business before ends now */ set({ pair: null }); solved = new Set(); seen = new Set(); was = null; if (S().plan === HOME_PLAN) set({ phase: 'first', line: FIRST, pile: undefined, pair: null, down: false }); else next(); },
};

/** Nobody is there: the button presses itself. The two strongest piles of one business, then of another one, and the first picture again. */
const SHOWS = ['electricians', 'mortgage', 'home-services', 'medical-dental', 'construction', 'retail'];
export function alone(): () => void {
  let on = true, at = 0; const loud = sound.on, goes = async (ms: number) => { await rest(ms); return on; };
  void (async () => {
    for (;;) {
      if (at % 2 === 0) { if (at) Alone.next(); if (!(await goes(6500))) return; } sound.on = false; // after two businesses the first picture stands there again: "press me"
      openIndustry(SHOWS[at++ % SHOWS.length]); if (!(await goes(3600))) return;
      for (let i = 0; i < 2; i++) { if (get().phase !== 'wait') break; set({ down: true }); await rest(170); set({ down: false }); if (!on) return; void does(); if (!(await goes(get().pile?.key === 'waiting' ? 15500 : get().pile?.key === 'stuck' ? 14500 : get().pile?.then ? 9000 : 6200))) return; if (i === 0) { next(); if (!(await goes(3400))) return; } }
    }
  })();
  return () => { on = false; sound.on = loud; set({ down: false }); };
}
if (typeof window !== 'undefined') Object.assign(window, { klBig: big });
