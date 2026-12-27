/**
 * THREE AGENTS BEHIND ONE VISIT (Chaim, Dec 27, 9:02 AM: "One is going to communicate. One is going to build the actual system. One is going to build a demonstration personalized to this user"). demo-system/ONE.md.
 * They never call each other. They meet on one page, `useVisitor`, and every field on it has one writer, everybody reads:
 *   notes            TALK      what's known about him, only out of his own words. What he didn't say stays empty
 *   pieces, ideas    BUILDER   what gets built, in this order, and the short list "We can also do this"
 *   demo             DATA      his own customer, his team, and what each of them sees
 *   step, state, did BUILD     where the visit is, and what of a piece really stands there (visit.ts runs it)
 * The builder and the demonstration agent are started again every time the notes change (`rev`), work beside the talk, and keep what they have when nothing better comes (no server: a plan out of his trade).
 * The talker says a piece only while it's being built, and "it's done" only when its state is 'stands', with the words of `did`.
 */
import { create } from 'zustand';

/** 'plays': nobody there, the demo plays without a sound. 'asks': somebody is there, his business isn't known. 'talks': it is, the small clean Kleegr stands there. 'builds', 'demo': steps 3 and 4. 'his': he plays with it. */
export type Step = 'plays' | 'asks' | 'talks' | 'builds' | 'demo' | 'his';

export interface Notes {
  /** His words: "kitchens, we make them and put them in". */ does: string; /** Key in data/industries, '' = not known, never guessed. */ trade: string; /** The name of his business. */ name: string;
  /** "40 people", "9 projects", "4 stores": only numbers he said. */ size: { people?: number; jobs?: number; places?: number };
  /** Whom he named: "my secretary Malky", "two project managers". */ people: { role: string; name?: string; many?: number }[];
  /** What he works with today: Excel, WhatsApp, paper. */ today: string[]; /** What bothers him, in his words, the worst first. */ hurts: string[];
  /** He said yes or no to these (ideas by id, or in his words). */ yes: string[]; no: string[];
  /** The talk as it was, the last thirty sentences. */ said: { who: 'he' | 'you'; text: string }[];
}
export type State = /** thought of, may still change */ 'waits' | 'builds' | 'stands' | /** it didn't work: nobody says a word of it */ 'failed' | /** he doesn't want it */ 'no';
/** What a piece may do while it's built. All of it stops by itself when he talks or presses (it throws), and the piece begins once more afterwards (`again`). */
export interface Hands {
  signal: AbortSignal; again: boolean; notes: Notes;
  /** Opens a real page. */ go(page: string): Promise<void>; /** One of the commands on the real Kleegr: what it really did. */ run(name: string, args: Record<string, unknown>): Promise<{ ok: boolean; did: string }>;
  /** The quiet mark around a thing on the page. */ point(at: string | { id: string } | { text: string; near?: string }): Promise<boolean>; wait(ms: number): Promise<void>;
}
export interface Piece {
  id: string; /** Four words at most: "Your project board". */ name: string; /** 'in': it's added. 'out': it leaves his menu, he doesn't need it. */ way: 'in' | 'out';
  /** What he hears and reads while it's built, one or two short sentences, what it is and why he wants it: "I'm adding you a board for your nine projects. One look, and you know where each one stands." */ say: string;
  /** Where one sees it: '/opportunities'. */ page: string; /** The lines it puts into his menu, or takes out of it. Nothing said: its page. */ menu?: string[]; /** Builds it on the real page, piece after piece, 3 to 8 seconds. Comes back with what stands there now, true, one short sentence; '' = it didn't work. */ do(h: Hands): Promise<string>;
  /** Written by the page. */ state: State; did: string;
}
/** One line of "We can also do this". He taps yes or no, or says it. */
export interface Idea { id: string; /** "A text before every visit" */ name: string; /** One short sentence. */ why: string }
/** Somebody of his team, or his customer, with a small screen of his own. */
export interface Person { id: string; /** "Malky" */ name: string; /** "the secretary" */ role: string; /** 'desk': a computer. 'phone': a telephone. */ screen: 'desk' | 'phone' }
export interface Scene { id: string; /** Whose screen it happens on. */ who: string; /** Who sees something new because of it. */ sees: string[]; /** One short sentence, for him. */ say: string; do(h: Hands): Promise<string> }
export interface Demo { /** "Mrs. Weiss wants a new kitchen" */ title: string; people: Person[]; scenes: Scene[] }

export interface Visitor { step: Step; notes: Notes; /** Goes up with every change of the notes. */ rev: number; pieces: Piece[]; ideas: Idea[]; demo: Demo | null; /** Something stands still because he talked or pressed: only his "go on" goes on. */ held: boolean; /** TALK: the question that's open right now, before the building ("What do you sell?"). '' = none. As long as one is, nothing else asks for his finger: only [Skip]. */ asks: string }
const NOBODY: Notes = { does: '', trade: '', name: '', size: {}, people: [], today: [], hurts: [], yes: [], no: [], said: [] };
const empty = (): Visitor => ({ step: 'plays', notes: { ...NOBODY }, rev: 0, pieces: [], ideas: [], demo: null, held: false, asks: '' });
export const useVisitor = create<Visitor>()(empty);
const set = useVisitor.setState, get = useVisitor.getState;

export const visitor = {
  get: (): Visitor => get(),
  /** TALK: something new about him. Lists are added to, never doubled. */
  note(p: Partial<Omit<Notes, 'said'>>): void { const n = get().notes, add = (a: string[], b?: string[]) => [...a, ...(b ?? []).filter((x) => x.trim() && !a.some((y) => y.toLowerCase() === x.toLowerCase()))]; set((s) => ({ rev: s.rev + 1, notes: { ...n, ...p, size: { ...n.size, ...p.size }, people: [...n.people, ...(p.people ?? []).filter((x) => !n.people.some((y) => y.role === x.role && y.name === x.name))], today: add(n.today, p.today), hurts: add(n.hurts, p.hurts), yes: add(n.yes, p.yes), no: add(n.no, p.no) } })); },
  /** TALK: it asks him this now; '' when he answered or skipped it. */
  asks(q: string): void { if (get().asks !== q) set({ asks: q }); },
  /** TALK: a sentence that was said. Nobody starts anew for it. */
  said(who: 'he' | 'you', text: string): void { set((s) => ({ notes: { ...s.notes, said: [...s.notes.said, { who, text }].slice(-30) } })); },
  /** BUILDER: the whole list anew, as often as it likes. What stands there already, or is being built, stays as it is. */
  pieces(l: Omit<Piece, 'state' | 'did'>[]): void { const was = get().pieces, keep = was.filter((x) => x.state !== 'waits'), no = get().notes.no; set({ pieces: [...keep, ...l.filter((x) => !keep.some((y) => y.id === x.id) && !no.includes(x.id)).map((x) => ({ ...x, state: 'waits' as const, did: '' }))] }); },
  /** BUILDER: four at most. What he answered already doesn't come back. */
  ideas(l: Idea[]): void { const { yes, no } = get().notes; set({ ideas: l.filter((x) => !yes.includes(x.id) && !no.includes(x.id)).slice(0, 4) }); },
  /** He tapped or said it. */
  answers(id: string, yes: boolean): void { /* he thought it over: the old answer doesn't count any more */ const other = yes ? 'no' : 'yes'; if (get().notes[other].includes(id)) set((s) => ({ notes: { ...s.notes, [other]: s.notes[other].filter((x) => x !== id) } })); visitor.note(yes ? { yes: [id] } : { no: [id] }); set((s) => ({ ideas: s.ideas.filter((x) => x.id !== id), pieces: yes ? s.pieces : s.pieces.map((x) => (x.id === id && x.state === 'waits' ? { ...x, state: 'no' as const } : x)) })); },
  /** DATA. */ demo(d: Demo): void { if (get().step !== 'demo') set({ demo: d }); },
  /** BUILD. */ step(to: Step): void { if (get().step !== to) set({ step: to, held: false }); }, state(id: string, state: State, did = ''): void { set((s) => ({ pieces: s.pieces.map((x) => (x.id === id ? { ...x, state, did } : x)) })); }, held(on: boolean): void { if (get().held !== on) set({ held: on }); },
  /** Somebody new. */ fresh(): void { set(empty()); },
};
/** An agent: it gets the notes as they are now, and a signal that ends when newer ones are there. `wait`: so long he has to be quiet with new notes before it begins (ms). */
export function agent(run: (n: Notes, signal: AbortSignal) => Promise<void>, wait = 700): () => void {
  let rev = 0, t: ReturnType<typeof setTimeout> | undefined, stop = new AbortController(); const off = useVisitor.subscribe((s) => { if (s.rev === rev) return; rev = s.rev; stop.abort(); clearTimeout(t); if (!s.rev || !s.notes.does) return; const mine = (stop = new AbortController()); t = setTimeout(() => { run(get().notes, mine.signal).catch((e) => { if (!mine.signal.aborted) console.warn('agent', e); }); }, wait); });
  return () => { off(); stop.abort(); clearTimeout(t); };
}
if (typeof window !== 'undefined') Object.assign(window, { klVisitor: visitor });
