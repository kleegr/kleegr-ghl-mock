/**
 * HIS OWN DEMONSTRATION, what happens in it (Chaim, Dec 27, 9:02 AM: "what he will be seeing, how he's going to be dealing with it, and how every team member will see"). One of his customers wants something, and it goes
 * from screen to screen through his people. This file is only the state: which card lies on whose screen, what the customer reads, how far it is. The cases themselves: cases/*.ts, the drawing: Screens.tsx.
 * Everything moves by a press: his own finger on the real button, or the visit presses it for him (`play.go`). Both are the same press, so he can take over in the middle and nothing happens twice.
 */
import { create } from 'zustand';
import { useVisitor, type Demo, type Hands, type Person, type Scene } from '../index';
import type { ID } from '@/types';
import { mine } from './his';

export type Kind = 'customer' | 'boss' | 'office' | 'site' | 'store' | 'van' | 'bills';
export interface Who extends Person { kind: Kind; /** One line under the name: "No prices, only the work". */ sees: string; user?: ID; contact?: ID; /** The store, the job it's about. */ place?: string }
/** One thing on somebody's screen: at most one question, at most two buttons. */
export interface Card { id: string; who: string; /** Small, on top: "Change, Orchard Street". */ tag: string; title: string; line?: string; rows?: [string, string][]; /** The row that counts. */ good?: number; big?: string; /** The scene its button plays. */ scene?: string; press?: string; no?: string; /** What stands there once it's done. */ did?: string; state: 'open' | 'yes' | 'no'; pic?: string }
/** What the customer has on the phone. */
export interface Line { id: string; from: 'he' | 'us'; text: string; paper?: { title: string; line: string; press: string; did: string; scene: string; sign?: boolean } }
export interface Act extends Omit<Scene, 'do'> { /** The press: what it does, on all screens and in his real Kleegr. Comes back with what stands there now. */ act(): string; /** The other button. */ no?(): string; /** The customer writes this himself: it stands in the line, ready to send. */ types?: string; /** Something goes out to the customer with this press. */ out?: boolean; /** What's written in it, by whom. */ words?: string }
export interface Case { id: string; title: string; people: Who[]; acts: Act[]; /** What the customer writes first. */ first: string; begin(): void }

interface Show { now: Case | null; cards: Card[]; chat: Line[]; done: string[]; said: Record<string, string>; /** Whose screen one sees. */ at: string; /** From whom to whom it just went. */ way: [string, string] | null; /** Something new there that nobody looked at yet. */ fresh: string[]; /** This button is being pressed. */ press: string; /** What's in the customer's writing line. */ typed: string; stopped: boolean }
const none = (): Show => ({ now: null, cards: [], chat: [], done: [], said: {}, at: '', way: null, fresh: [], press: '', typed: '', stopped: false });
export const useShow = create<Show>()(none);
const set = useShow.setState, get = useShow.getState;
let n = 0; const id = (w: string) => `${w}_${++n}`;

export const show = {
  card(c: Omit<Card, 'id' | 'state'> & { state?: Card['state'] }): string { const x: Card = { state: c.press ? 'open' : 'yes', ...c, id: id('card') }; set((s) => ({ cards: [x, ...s.cards], fresh: s.at === c.who ? s.fresh : [...new Set([...s.fresh, c.who])] })); return x.id; },
  turn(scene: string, state: Card['state'], patch: Partial<Card> = {}): void { set((s) => ({ cards: s.cards.map((c) => (c.scene === scene ? { ...c, ...patch, state } : c)) })); },
  /** A message on the customer's phone, theirs or ours. */
  line(from: Line['from'], text: string, paper?: Line['paper']): void { const c = customer(); set((s) => ({ chat: [...s.chat, { id: id('line'), from, text, paper }], fresh: from === 'us' && c && s.at !== c.id ? [...new Set([...s.fresh, c.id])] : s.fresh })); },
  look(who: string): void { set((s) => ({ at: who, fresh: s.fresh.filter((x) => x !== who) })); },
};
export const customer = () => get().now?.people.find((p) => p.kind === 'customer');
export const of = (kind: Kind) => get().now?.people.find((p) => p.kind === kind);
/** Which press is next. */
export const next = (): Act | undefined => { const s = get(); return s.stopped ? undefined : s.now?.acts.find((a) => !s.done.includes(a.id)); };

/** The case is through (or he said no): now everything on every screen is his to try. */
export const useThrough = () => useShow((s) => !!s.now && (s.stopped || s.done.length >= s.now.acts.length));
/** Also when he stopped it himself and looks around: then there's more on every screen than only the case. */
export const useFree = () => { const held = useVisitor((s) => s.held), through = useThrough(); return held || through; };
/** What the customer is about to write, when it's his turn to write. */
export const toType = (): { scene: string; text: string } | undefined => { const c = get().now, a = next(); if (!c || !a || people(c).get(a.who) !== 'customer') return undefined; const text = a.types ?? (a === c.acts[0] ? c.first : ''); return text ? { scene: a.id, text } : undefined; };
const people = (c: Case) => new Map(c.people.map((p) => [p.id, p.kind]));
export const play = {
  begin(c: Case): void { if (get().now === c) return; mine.id = c.people.find((p) => p.kind === 'customer')?.contact; set({ ...none(), now: c, at: c.people[0].id }); c.begin(); },
  again(): void { const c = get().now; if (c) { set({ ...none(), now: c, at: c.people[0].id }); c.begin(); } },
  /** The button of this scene, by a finger or by the visit. Only the one whose turn it is does something. */
  press(scene: string, yes = true): void {
    const s = get(), a = s.now?.acts.find((x) => x.id === scene); if (!a) return;
    if (!yes) { if (a.no && next()?.id === scene) { const did = a.no(); set((x) => ({ stopped: true, said: { ...x.said, [scene]: did } })); } return; }
    if (s.stopped && a.no && !s.done.includes(scene)) set({ stopped: false }); else if (next()?.id !== scene) return;
    const did = a.act(); set((x) => ({ typed: '', done: [...x.done, scene], said: { ...x.said, [scene]: did } })); const to = a.sees[0]; if (to && to !== a.who) set({ way: [a.who, to] });
  },
  /** The visit plays it: goes to that screen, lets him look, presses. Cut in the middle it begins there again; what he pressed himself is done already. */
  async go(scene: string, h: Hands): Promise<string> {
    const a = get().now?.acts.find((x) => x.id === scene); if (!a) return ''; if (get().done.includes(scene)) return get().said[scene] ?? ''; if (get().stopped) return '';
    try {
      if (get().at !== a.who) { show.look(a.who); await h.wait(900); }
      const t = toType(); if (t?.scene === scene && !get().typed) { for (let i = 3; i <= t.text.length + 2; i += 3) { set({ typed: t.text.slice(0, i) }); await h.wait(60); } await h.wait(300); } else await h.wait(1500);
      set({ press: scene }); await h.wait(420); play.press(scene); await h.wait(1500);
    } finally { set({ press: '' }); } return get().said[scene] ?? '';
  },
};
/** The form the three agents share: people and scenes, the presses inside. */
export const demoOf = (c: Case): Demo & { its: Case } => ({ title: c.title, people: c.people.map(({ id: i, name, role, screen }) => ({ id: i, name, role, screen })), scenes: [...c.acts.map((a) => ({ id: a.id, who: a.who, sees: a.sees, say: a.say, do: (h: Hands) => { play.begin(c); return play.go(a.id, h); } })),
  /* then it's his to play with: it stays open. A press of his holds it for as long as he likes, and "Go on" brings him to his Kleegr */ { id: 'yours', who: 'boss', sees: [], say: 'Now you. Press on anybody up there, and try it yourself.', do: async (h: Hands) => { if (!h.again) await h.wait(22000); return 'He tried it himself.'; } }], its: c });
