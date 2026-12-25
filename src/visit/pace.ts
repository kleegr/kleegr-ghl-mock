/**
 * Lane 12. His hand on the whole thing (HIS-LIST 5): faster, slower, more, back, stop, take it all off, everything, only one thing, start over, another
 * business. Said (leads.ts), typed, pressed (touch.ts) or asked by the brain (modules/steps/commands.ts), it's always this.
 *   pace.hears(words)  does he steer? What comes back goes to pace.do. pace.left(words): what he said behind it, for the brain
 *   pace.do(what, say) does it at once. After a stop nothing here signs, sends, writes or presses any more until he says so
 */
import { create } from 'zustand';
import type { Talk } from '@/assistant/talk';
import { canvas, LINE, useCanvas } from '@/canvas/state';
import { industryOf } from '@/data/industries';
import { door } from '@/data/industries/made/link';
import { madeOf } from '@/data/industries/made/now';
import { WANTS } from '@/data/industries/troubles';
import { everybodyStops } from '@/people/live';
import { dropCall, useCall } from '@/people/call';
import { openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { hears, type Way } from '@/modules/steps/hears';
import { fitting, OFFERS, thing, type Area, type Offer } from '@/modules/steps/offers';
import { useVisit, visit } from './index';
import { walk } from './walk';

const S = useStore.getState, DEMO = 'Free demo', sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
interface State { /** The pieces he saw, in their order. */ shown: string[]; /** The ones he turned down, and their corners. */ no: string[]; noArea: Area[]; /** What stands there as buttons now. */ offers: Offer[]; /** It goes on by itself: one after the other until he says stop. */ runs: boolean; /** What he said he wants, and what kind of business it is when it isn't a ready trade. */ want: string; kinds: string; visitor: unknown }
const NONE = { shown: [], no: [], noArea: [], offers: [], runs: false, want: '', kinds: '' }, who = () => S().visitor;
export const usePace = create<State>()(() => ({ ...NONE, visitor: undefined }));
const get = usePace.getState, set = (x: Partial<State>) => usePace.setState(x), him = () => { if (get().visitor !== who()) set({ ...NONE, visitor: who() }); return get(); };
type Say = (line: string) => unknown;
let turn = 0, says: Say | undefined, speed = 1, goOn: (() => void) | undefined;
// everything that ever stood there counts as seen, whoever brought it
useCanvas.subscribe((s, was) => { if (s.stands === was.stands) return; const n = s.stands.find((x) => x.where === 'big')?.name; if (n && !him().shown.includes(n)) set({ shown: [...get().shown, n] }); });
const talk = () => (typeof window === 'undefined' ? undefined : (window as unknown as { klTalk?: Talk }).klTalk);

/** The next two or three for him. */
export const offers = (n = 2): Offer[] => { const h = him(), k = S().plan.kit ?? '', x = industryOf(k), v = useVisit.getState(); return fitting({ trade: k, kinds: h.kinds || madeOf(k)?.letters, want: h.want || WANTS.find((w) => w.key === v.key)?.key, shown: h.shown, no: h.no, noArea: h.noArea, away: x?.away ?? [] }, n); };
/** The buttons under what stands there: the next two that fit him, and the free demo. */
function ask() { const l = offers(2); set({ offers: l }); useCanvas.setState({ invite: false }); canvas.ask('', [...l.map((o) => o.pick), DEMO]); }
async function bring(o: Offer): Promise<void> {
  const my = ++turn; set({ offers: [] }); if (!useCanvas.getState().on) canvas.on(); canvas.ask('', []); if (get().runs === false || speed > 0.3) await says?.(o.say); if (my !== turn) return;
  try { await canvas.show(o.piece, o.args ?? {}); } catch (e) { console.warn(`pace: ${o.piece} didn't come`, e); } if (!get().shown.includes(o.piece)) set({ shown: [...get().shown, o.piece] }); if (my === turn && !get().runs) ask();
}
/** Faster, when no story runs: one after the other, as long as he likes. */
async function run() {
  if (get().runs) return; set({ runs: true }); for (let i = 0; i < 8 && get().runs; i++) { const o = offers(4).find((x) => x.piece !== 'call'); /* a phone to pick up isn't something that runs by */ if (!o) break; await bring(o); const my = turn; canvas.ask('', ['Stop']); await sleep(2600 * speed); if (my !== turn) return; }
  if (get().runs) { set({ runs: false }); ask(); }
}
/** A story keeps its own customers: visit.stop() lets them go on again where they were, so they aren't stopped here before it. */
const quiet = () => { turn++; set({ runs: false }); talk()?.work.halt(); };
const halt = () => { quiet(); const f = everybodyStops(), was = goOn; goOn = () => { was?.(); f(); }; };
const empty = (line = LINE, picks = WANTS.map((x) => x.pick)) => { visit.end(); canvas.clear(); canvas.on(); set({ offers: [] }); canvas.ask(line, picks); };
/** Which of the big words lead where the empty screen begins (touch.ts, leads.ts). `business`: he's asked what he does. */
export interface Steered { ok: boolean; did: string; /** The empty screen begins again: "want" or "business". */ begins?: 'want' | 'business'; what?: string }
const lists = () => S().lists.map((l) => l.many);

export const pace = {
  /** Does he steer, or did he pick one of the offers that stand there? Then what comes back goes to `do`. */
  hears(said: string): string | undefined {
    const w = said.trim().toLowerCase().replace(/[.!?]+$/, ''), o = get().offers.find((x) => x.pick.toLowerCase().replace(/[.!?]+$/, '') === w); if (o) return `offer ${o.piece}`;
    const h = hears(said); /* "next", and nothing rests: he wants the next one, and that's never a no (CHECK 361) */ if (h?.way === 'on' && !pace.rests() && /^\W*(?:(?:ok(?:ay)?|yes|yeah|please|and)\W+)*(?:next|nu+|veiter|vaiter|weiter|and then|what then)\b/i.test(said)) return 'more'; if (!h || (h.way === 'on' && !pace.rests())) return undefined; if (h.way === 'only' && !thing(h.what ?? '', lists())) return undefined; return h.what ? `${h.way} ${h.what}` : h.way;
  },
  /** What he said behind it: "Stop. Show me my calendar." */
  left: (said: string): string | undefined => hears(said)?.rest,
  /** He said stop, and nothing goes on. */
  rests: () => useVisit.getState().rests || !!goOn || walk.at.rests,
  offers, /** The next ones for him as buttons, without a word: a press or his words bring them (`hears`). */ stand(n = 2): string[] { const l = offers(n); set({ offers: l }); return l.map((o) => o.pick); }, /** He turned that down: nothing of that corner comes by itself again. */ turns(piece: string) { const o = OFFERS.find((x) => x.piece === piece); him(); set({ no: [...new Set([...get().no, piece])], noArea: o ? [...new Set([...get().noArea, o.area])] : get().noArea }); },
  get picks() { return get().offers.map((o) => o.pick); },
  /** What he said he wants (more, paid, less), and what kind of business it is. */
  knows(x: { want?: string; kinds?: string }) { him(); set(x); },
  /** `say`: says a line out loud and comes back when it's said. Without it nobody says anything. */
  async do(asked: string, say?: Say): Promise<Steered> {
    const [w, ...more] = asked.split(' '), way = w as Way | 'offer', what = more.join(' '); if (say) says = say; him(); if (way === 'offer') { const o = get().offers.find((x) => x.piece === what) ?? OFFERS.find((x) => x.piece === what); if (!o) return { ok: false, did: '' }; goOn = undefined; if (useVisit.getState().on) visit.end(); await bring(o); return { ok: true, did: `it stands there: ${o.pick}` }; }
    const v = useVisit.getState(), c = useCanvas.getState(), story = v.on && v.place !== 'end', stands = c.stands.length > 0;
    switch (way) {
      case 'stop': { if (story) { quiet(); goOn = undefined; visit.stop(); return { ok: true, did: 'everything stands still, nothing goes out' }; } halt(); const call = useCall.getState().call; if (call && call.state !== 'over') dropCall(); if (stands) canvas.ask('', ['Go on', 'Something else', DEMO]); return { ok: true, did: 'everything stands still, nothing goes out' }; }
      case 'on': { if (v.on && v.rests) { goOn = undefined; void visit.next(); return { ok: true, did: 'it goes on where it stood' }; } if (goOn) { const f = goOn; goOn = undefined; f(); ask(); return { ok: true, did: 'it goes on where it stood' }; } return pace.do('more', say); }
      case 'more': {
        if (story) { void visit.more(); return { ok: true, did: 'the next one comes' }; } goOn = undefined; const [o] = offers(1); if (!o) return { ok: false, did: 'he saw everything that fits him, now all of Kleegr' }; if (v.on) visit.end(); await bring(o); return { ok: true, did: `it stands there: ${o.pick}`, what: o.say };
      }
      case 'faster': { goOn = undefined; speed = speed < 1 ? 0.3 : 0.6; if (story) { visit.speed('faster'); return { ok: true, did: 'faster: one after the other, few words' }; } if (v.on) visit.end(); visit.speed('faster'); void run(); return { ok: true, did: 'faster: one after the other, few words' }; }
      case 'slower': { speed = 1.5; const ran = get().runs; set({ runs: false }); visit.speed('slower'); if (ran && !v.on) ask(); return { ok: true, did: 'slower: one thing at a time, and it waits for him' }; }
      case 'back': {
        if (v.on) quiet(); else halt(); goOn = undefined; if (v.on) { const r = await visit.back(); if (!r.else) return { ok: true, did: 'the one before stands there again' }; empty(); return { ok: true, did: 'the empty screen', begins: 'want' }; }
        const l = [...c.stands].sort((a, b) => b.turn - a.turn), to = l[1]; if (!to) { empty(); return { ok: true, did: 'the empty screen', begins: 'want' }; } canvas.away(l[0].name); await canvas.focus(to.id); ask(); return { ok: true, did: 'the one before stands there again' };
      }
      case 'no': {
        const big = c.stands.find((x) => x.where === 'big')?.name, o = OFFERS.find((x) => x.piece === big), l = get().offers.map((x) => x.piece); halt(); goOn = undefined; if (v.on) visit.stop(); if (big || l.length) set({ no: [...new Set([...get().no, ...(l.length ? l : big ? [big] : [])])], noArea: o && !l.length ? [...new Set([...get().noArea, o.area])] : get().noArea });
        if (v.on) visit.end(); if (stands) ask(); else empty(); return { ok: true, did: 'that one is off the list, it never comes back by itself', ...(stands ? {} : { begins: 'want' as const }) };
      }
      case 'empty': halt(); goOn = undefined; empty(); return { ok: true, did: 'the screen is empty, everything is still kept', begins: 'want' };
      case 'everything': {
        halt(); goOn = undefined; if (v.on) visit.end(); if (!useCanvas.getState().on && !useCanvas.getState().mine) { canvas.more(); return { ok: true, did: 'all of Kleegr stands there, every page' }; } canvas.ask('', []); if (useCanvas.getState().on) await canvas.whole(); canvas.more(); for (let i = 0; i < 40 && useCanvas.getState().on; i++) await sleep(50); canvas.ask('', ['Something else', DEMO]); return { ok: true, did: 'all of Kleegr stands there, every page' };
      }
      case 'only': {
        const t = thing(what, lists()); if (!t) return { ok: false, did: `There's no ${what} by itself.` }; halt(); goOn = undefined; if (v.on) visit.end(); canvas.clear(); canvas.on(); canvas.ask('', []); await canvas.show(t.piece, t.args); ask(); return { ok: true, did: `only ${what} stands there` };
      }
      case 'again': { halt(); goOn = undefined; const k = S().plan.kit; visit.end(); door.clear(); /* whoever comes now has no name yet */ if (k && industryOf(k)) openIndustry(k); set({ ...NONE, visitor: who() }); speed = 1; visit.speed('normal'); empty(); return { ok: true, did: 'everything is fresh, the empty screen', begins: 'want' }; }
      case 'other': halt(); goOn = undefined; visit.end(); set({ ...NONE, visitor: who() }); speed = 1; visit.speed('normal'); empty(); return { ok: true, did: 'the empty screen, he says his other business', begins: 'business', ...(what ? { what } : {}) };
    }
  },
};
if (typeof window !== 'undefined') Object.assign(window, { klPace: pace });
