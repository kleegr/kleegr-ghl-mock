/**
 * THE AGENTS BEHIND ONE VISIT (Chaim, Dec 27, 9:02 AM: "One is going to communicate. One is going to build the actual system. One is going to build a demonstration personalized to this user"). demo-system/ONE.md.
 * They never call each other. They meet on one page, `useVisitor`, and every field on it has one writer, everybody reads:
 *   notes            TALK      what's known about him, only out of his own words. What he didn't say stays empty
 *   profile          PROFILER  the picture of him: who he is, how he is, what he has to see and why, best first, what he doesn't need, and the one thing still unknown that would change the most (profile/)
 *   plan             DIRECTOR  his demonstration, scene after scene: page, what happens there, one line, why for him, how long
 *   learned          LEARNER   what earlier visitors of his kind asked, and what worked. The others only read it
 *   pieces, ideas    BUILDER   what gets built, in this order, and the short list "We can also do this"
 *   demo             DATA      his own customer, his team, and what each of them sees
 *   step, whole, state, did BUILD   where the visit is, and what of a piece really stands there (visit.ts runs it)
 * The builder and the demonstration agent are started again every time the notes change (`rev`), work beside the talk, and keep what they have when nothing better comes (no server: a plan out of his trade).
 * The talker says a piece only while it's being built, and "it's done" only when its state is 'stands', with the words of `did`.
 */
import { create } from 'zustand';
import { isOrder, told } from '@/tools/told';
import { talks } from './profile/talk';

/** 'plays': nobody there, the demo plays without a sound. 'asks': somebody is there, his business isn't known. 'talks': it is, the small clean Kleegr stands there. 'builds', 'demo': steps 3 and 4. 'his': he plays with it. */
export type Step = 'plays' | 'asks' | 'talks' | 'builds' | 'demo' | 'his';

export interface Notes {
  /** His words: "kitchens, we make them and put them in". */ does: string; /** Key in data/industries, '' = not known, never guessed. */ trade: string; /** The name of his business. */ name: string;
  /** "40 people", "9 projects", "4 stores": only numbers he said. */ size: { people?: number; jobs?: number; places?: number };
  /** Whom he named: "my secretary Malky", "two project managers". */ people: { role: string; name?: string; many?: number }[];
  /** What he works with today: Excel, WhatsApp, paper. */ today: string[]; /** What bothers him, in his words, the worst first. */ hurts: string[];
  /** He said yes or no to these (ideas by id, or in his words). */ yes: string[]; no: string[];
  /** How one customer goes through by him, in his order and his words: "they call", "I measure", "I wait". */ steps?: string[]; /** On whom he waits: "the city, for the permit". */ waits?: string[]; /** Programs he wants to keep. */ keeps?: string[];
  /** What he had before, and why it didn't work. */ tried?: string[]; /** Who in his office would work with it. */ runs?: string; /** His own questions about Kleegr, short, each once. */ asked?: string[];
  /** How he himself is called, only when he said so: "I'm Chaim". Never somebody else's name. */ called?: string; /** Two stand there, or somebody at home: who has to say yes, and who doubts, by what he is to him, never a name: "father", "partner". Only out of their own words, never out of a voice or an age. */ decides?: string; doubts?: string;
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
  /** What he hears while it's built, one or two short sentences, what it is and why he wants it: "I'm adding you a board for your nine projects. One look, and you know where each one stands." */ say: string; /** What he reads when nobody hears it: shorter, one row at a time (lines.ts). */ reads?: string;
  /** It ends what he complained about: that one comes first, alone (visit.ts). 1 = the worst. */ first?: number;
  /** Where one sees it: '/opportunities'. */ page: string; /** The lines it puts into his menu, or takes out of it. Nothing said: its page. */ menu?: string[]; /** Builds it on the real page, piece after piece, 3 to 8 seconds. Comes back with what stands there now, true, one short sentence; '' = it didn't work. */ do(h: Hands): Promise<string>;
  /** Written by the page. */ state: State; did: string;
}
/** One line of "We can also do this". He taps yes or no, or says it. */
export interface Idea { id: string; /** "A text before every visit" */ name: string; /** One short sentence. */ why: string }
/** Somebody of his team, or his customer, with a small screen of his own. */
export interface Person { id: string; /** "Malky" */ name: string; /** "the secretary" */ role: string; /** 'desk': a computer. 'phone': a telephone. */ screen: 'desk' | 'phone' }
export interface Scene { id: string; /** Whose screen it happens on. */ who: string; /** Who sees something new because of it. */ sees: string[]; /** One short sentence, for him. */ say: string; do(h: Hands): Promise<string> }
export interface Demo { /** "Mrs. Weiss wants a new kitchen" */ title: string; people: Person[]; scenes: Scene[] }


// ── FOUR AGENTS (Chaim, Dec 27, 1:22 PM). PROFILE keeps this file from now on and only adds to it ──
/** 'said': out of his own mouth. 'likely': businesses like his usually have it. A likely thing is NEVER said to him as a fact about him, only asked or shown ("Most builders lose the extras. You too?"). */
export type Sure = 'said' | 'likely';
/** One thing about him. `words`: his own, when he said it. */
export interface Fact { text: string; sure: Sure; words?: string }
/** What bothers him. `id` names the kind of headache (profile/heads.ts), the same in every trade. */
export interface Hurt extends Fact { id: string }
/** Can he have it? 'yes': clients have it today. 'first': yes, something has to be done before. 'switch': our team switches it on. 'plan': an extra on some plans. 'build': our team builds it for him. 'soon' and 'no' never stand in `sees`. */
export type Has = 'yes' | 'first' | 'switch' | 'plan' | 'build' | 'soon' | 'no';
/** One thing he has to see. */
export interface Need {
  /** The thing Kleegr can do (profile/can.ts): 'extras', 'bill.again'. */ id: string; /** Four or five words: "Extras get signed first". */ name: string;
  /** One short sentence, why just this for just him, for the other agents to say in their own words. A likely trouble stands in it as likely. */ why: string;
  /** Whether that reason is his own word or ours. */ sure: Sure; /** The headache it ends (Hurt.id), '' = none, it's the wow. */ ends: string; /** Where one sees it in the demo: '/opportunities'. */ page: string;
  /** Orders of the assistant's that show it, the best first, as in know/cards.json: 'bill.make {"who":"Klein"}'. The names in them are only examples. */ show: string[]; /** The cards of know/cards.json that know everything about it. */ cards: string[]; has: Has; /** What has to be said with it, so that nobody promises too much: "It doesn't show where the truck is." */ but?: string;
  /** Where it stands in HIS Kleegr, when his own business has a page for it: his board, his list, his rule, by its name. Better than `page` when it's there. */ his?: { page: string; name: string; from?: string };
}
/** What he does not need, so that nobody shows it, offers it or talks about it. `said`: he said no himself, it never comes back in any form. */
export interface Not { id: string; name: string; why: string; said: boolean; /** Pages that stay out. */ pages: string[] }
/** How he TALKS, only that: short or long, in a hurry, with doubts. Never looks, family, faith, health or a guess about his character. Each from 0 (no sign of it) to 3 (plain). */
export interface Manner { hurry: number; doubts: number; curious: number; /** 0 = he talks like an owner, 3 = he talks like somebody of the trade ("does it have an API"). */ technical: number; /** Few words, or none. */ quiet: number; /** He laughs, likes it, wants more. */ warm: number }
/** Only what he said himself and how he talks. What's 'likely' is about businesses like his, not about him: whoever keeps something of a visit (LEARNER) keeps only what's 'said'. */
export interface Profile {
  /** The notes it was made from (Visitor.rev), so that everybody sees whether it's still him. */ rev: number; /** 'rules': the first picture, in the same moment. 'deep': the model thought about it. */ by: 'rules' | 'deep';
  /** Key in data/industries, '' = not known. */ trade: string; /** What a business like his is called in the middle of a sentence: "builders", "stores", "property managers". '' = not known. */ kind: string;
  /** '' = not known. alone = 1, small = up to 9, company = up to 49, big = 50 and more, or several places. */ size: '' | 'alone' | 'small' | 'company' | 'big';
  /** Who stands there, one sentence only out of his own words: "He builds houses with 40 people, and the extras never get billed." Safe to say. */ line: string;
  /** Who has to say yes, and who of them doubts, as they said it: "father", "partner". The talker turns to that one. */ decides?: string; doubts?: string;
  /** What he does, how big, whom he has, how he works today. */ facts: Fact[]; /** The worst first, what he said before what's likely. */ hurts: Hurt[]; is: Manner;
  /** What he has to see to say wow, best first, at most six. The first one ends his headache when he said one. */ sees: Need[]; /** He doesn't need it. */ not: Not[];
  /** GOOD ENOUGH FOR HIS OWN DEMONSTRATION? (Chaim, Dec 27, 3:24 PM: "We cannot start right away ... we have to build out a certain profile for him. What we could do is show him an overview of what Kleegr is all about as a whole ... then once we have it ready we can go into his personalized demo.") Till then the whole of Kleegr stands on the screen. Yes: his business and one of his troubles; or his business and how many they are, when he was asked for a trouble and said none (profile/read.ts, enoughOf). `ask` is the one thing that would change his demonstration the most, also when it's good enough already. */
  enough: boolean; /** What's still missing for it, the most important first: 'does', 'hurts', 'people'. Empty when it's good enough and nothing is open. */ misses: ('does' | 'people' | 'hurts')[];
  /** The one thing still unknown that would change the most, as a hint: the talker uses it when the talk gives room for it, once, and never one after the other. `why`: the reason, said with it ("so I show you the right size"). null = nothing is worth a question now. */ ask: { what: string; q: string; why: string; /** Only behind a guess ("... and then come the extras. Right?"): what a bare "yes" means, his headache in plain words, for `visitor.note({ hurts: [yes] })`. */ yes?: string } | null;
}
/** One scene of his demonstration. `do` is what really happens on the page, and it throws when he talks or presses (Hands). */
export interface PlanScene { id: string; /** '/opportunities' */ page: string; /** What happens there, for whoever reads the plan: "the change order goes out and he signs". */ what: string; /** The one spoken line. */ say: string; /** Why for him. */ why: string; /** Need.id it shows, '' = none. */ need: string; /** Seconds. */ secs: number; /** Whose screen, when it's somebody's (Person.id). */ who?: string; do(h: Hands): Promise<string> }
/** `overview`: what Kleegr is, 30 to 45 seconds, starts at once. `scenes`: his own deep dive. `ready`: the deep dive stands and may begin. */
export interface Plan { /** Profile.rev it was made for. */ rev: number; by: 'rules' | 'deep'; title: string; people: Person[]; overview: PlanScene[]; scenes: PlanScene[]; ready: boolean }
/** What earlier visitors of his kind asked. Only the LEARNER writes it, checked by plain rules: no price, no link, no name, no promise in it. It's a hint, never a fact about Kleegr and never one about him. */
export interface Learned {
  /** Whose kind it is: Profile.trade, '' = everybody. */ trade: string; /** How many visitors it's made of. */ visits: number;
  /** What they asked, the most asked first. `card`: which card of know/cards.json answers it. `say`: the short answer that worked. */ asked: { words: string; times: number; card?: string; say?: string }[];
  /** Headaches they told (Hurt.id), the most told first. */ hurts: { id: string; times: number }[]; /** What kept them there, and where they left (Need.id or a page). */ held: { what: string; times: number }[]; left: { what: string; times: number }[]; /** What Kleegr couldn't answer. */ open: string[];
}

export interface Visitor { /** BUILD: all of his company stands there, not only the one piece that ends his headache. */ whole: boolean; step: Step; notes: Notes; /** Goes up with every change of the notes. */ rev: number; profile: Profile | null; plan: Plan | null; learned: Learned | null; pieces: Piece[]; ideas: Idea[]; demo: Demo | null; /** Something stands still because he talked or pressed: only his "go on" goes on. */ held: boolean; /** TALK: the question that's open right now, before the building ("What do you sell?"). '' = none. As long as one is, nothing else asks for his finger: only [Skip]. */ asks: string }
const NOBODY: Notes = { does: '', trade: '', name: '', size: {}, people: [], today: [], hurts: [], yes: [], no: [], said: [] };
const empty = (): Visitor => ({ whole: false, step: 'plays', notes: { ...NOBODY }, rev: 0, profile: null, plan: null, learned: null, pieces: [], ideas: [], demo: null, held: false, asks: '' });
export const useVisitor = create<Visitor>()(empty);
const set = useVisitor.setState, get = useVisitor.getState;
/** Six trucks are no six branches (PLAYED, round 5): places are places only when one of these words was said. */ export const PLACE = /\b(?:stores?|shops?|offices?|places?|locations?|branch(?:es)?|build\w*|homes?|houses|hotels?|motels?|restaurants?|clinics?|schools?|warehouses?|show ?rooms?|centers?|stations?|laundromats?|gyms?|salons?|pharmac\w+|super ?markets?|groceries|plants?|factor\w+|halls?|sites?|cities|towns|washes|pools|yeshivas?|camps?|bakeries|shuls?|units|apartments|properties)\b/i;
/** "I am from Rosen Builders", "my name is Moshe": who he is, and nobody's headache. */ const WHO = /^\W*(?:(?:hi|hello|so|well|um+|uh+)[, ]+)*(?:(?:i'?m|i am|we'?re|we are|this is|it'?s) (?:from|with|here (?:from|with)) (?!.*\b(?:never|nobody|always|don'?t|can'?t|problem|headache|late|lost|too)\b)|my name(?:'s| is)\b)/i;

export const visitor = {
  get: (): Visitor => get(),
  /** TALK: something new about him. Lists are added to, never doubled. */
  note(p_: Partial<Omit<Notes, 'said'>>): void { const n = get().notes, p = p_.size?.places && !PLACE.test(`${n.said.map((x) => x.text).join(' ')} ${n.does} ${p_.does ?? ''}`) ? { ...p_, size: { ...p_.size, places: undefined, ...(n.size.jobs || p_.size.jobs ? {} : { jobs: p_.size.places }) } } : p_, add = (a: string[], b?: string[]) => [...a, ...(b ?? []).filter((x) => x.trim() && !a.some((y) => y.toLowerCase() === x.toLowerCase()))]; set((s) => ({ rev: s.rev + 1, notes: { ...n, ...p, size: { ...n.size, ...p.size }, people: [...n.people, ...(p.people ?? []).filter((x) => !n.people.some((y) => y.role === x.role && y.name === x.name))], today: add(n.today, p.today?.filter((x) => !isOrder(x))), hurts: add(n.hurts, p.hurts?.filter((x) => !isOrder(x) && !WHO.test(x) && !talks(x, n.said.filter((y) => y.who === 'he').map((y) => y.text)))), /* his steps come in order: the longer telling counts */ steps: (p.steps?.length ?? 0) >= (n.steps?.length ?? 0) ? (p.steps ?? n.steps ?? []).slice(0, 8) : n.steps, waits: add(n.waits ?? [], p.waits).slice(0, 4), keeps: add(n.keeps ?? [], p.keeps).slice(0, 4), tried: add(n.tried ?? [], p.tried).slice(0, 3), asked: add(n.asked ?? [], p.asked).slice(-8), yes: add(n.yes, p.yes), no: add(n.no, p.no) } })); },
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
  /** PROFILER: the whole picture anew, as often as it likes. One that was made from older notes than the picture that stands doesn't count any more. */
  profile(p: Profile): void { const was = get().profile; if (was && (p.rev < was.rev || (p.rev === was.rev && p.by === 'rules' && was.by === 'deep'))) return; set({ profile: p }); },
  /** DIRECTOR: the whole plan anew. */ plan(p: Plan): void { set({ plan: p }); },
  /** LEARNER: what fits the one who stands there now. */ learned(l: Learned | null): void { set({ learned: l }); },
  /** DATA. */ demo(d: Demo): void { if (get().step !== 'demo') set({ demo: d }); },
  /** BUILD. */ whole(): void { if (!get().whole) set({ whole: true }); }, step(to: Step): void { if (get().step !== to) set({ step: to, held: false }); }, state(id: string, state: State, did = ''): void { set((s) => ({ pieces: s.pieces.map((x) => (x.id === id ? { ...x, state, did } : x)) })); }, held(on: boolean): void { if (get().held !== on) set({ held: on }); },
  /** Somebody new. */ fresh(): void { set(empty()); },
};
/** An agent: it gets the notes as they are now, and a signal that ends when newer ones are there. `wait`: so long he has to be quiet with new notes before it begins (ms). */
export function agent(run: (n: Notes, signal: AbortSignal) => Promise<void>, wait = 700): () => void {
  let rev = 0, t: ReturnType<typeof setTimeout> | undefined, stop = new AbortController(); const off = useVisitor.subscribe((s) => { if (s.rev === rev) return; rev = s.rev; stop.abort(); clearTimeout(t); if (!s.rev || !s.notes.does) return; const mine = (stop = new AbortController()); t = setTimeout(() => { const n = get().notes; run({ ...n, said: told(n.said) } /* an order that's done says nothing about his business (tools/told.ts) */, mine.signal).catch((e) => { if (!mine.signal.aborted) console.warn('agent', e); }); }, wait); });
  return () => { off(); stop.abort(); clearTimeout(t); };
}
/** The same for whoever works from the picture instead of the notes (DIRECTOR, LEARNER, the look): runs with every new profile, and its signal ends when a newer one is there. */
export function follows(run: (p: Profile, signal: AbortSignal) => Promise<void>, wait = 0): () => void {
  let was: Profile | null = null, t: ReturnType<typeof setTimeout> | undefined, stop = new AbortController(); const off = useVisitor.subscribe((s) => { if (s.profile === was) return; was = s.profile; stop.abort(); clearTimeout(t); const p = was; if (!p) return; const mine = (stop = new AbortController()); t = setTimeout(() => { run(p, mine.signal).catch((e) => { if (!mine.signal.aborted) console.warn('follows', e); }); }, wait); });
  return () => { off(); stop.abort(); clearTimeout(t); };
}
if (typeof window !== 'undefined') Object.assign(window, { klVisitor: visitor });
