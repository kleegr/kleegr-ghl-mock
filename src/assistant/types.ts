import type { useStore } from '@/store/useStore';
import type { Calendar, Contact } from '@/types';
import type { Made } from '@/canvas/built';

export type Store = ReturnType<typeof useStore.getState>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Args = Record<string, any>;

/** Where the hand goes: a data-tour key, a record (data-id), or words that stand on the screen. */
export type Target = string | { id: string; /** when the record has no mark on the screen yet */ text?: string; near?: string } | { text: string; near?: string } | HTMLElement;

export interface Done {
  /** What is true now, read back out of the store: "Klein, Tuesday 2:00 PM, boiler check". */
  did: string;
  point?: Target;
  /** What was read out, in that order, with whose it is beside it: "the second one" is the second he heard (tools/nth.ts). */
  ids?: string[];
  /** What exists now that wasn't there before, one short line for each ("6 loan officers"): shown at the foot of his Kleegr (canvas/built.ts). */
  made?: Made[];
  /** The step that lies right behind it: the voice asks whether they should hear about it, he says yes, and this happens. */
  yes?: { name: string; args: Args };
}
/** It didn't happen. `say` is spoken out loud, with a way on. */
export class Problem extends Error {
  say: string;
  /** What to do when he answers yes to it. */
  yes?: { name: string; args: Args };
  /** It stands like that already: among many that's none that failed. */ same = false; static already(say: string) { const p = new Problem(say); p.same = true; return p; }
  constructor(say: string, yes?: { name: string; args: Args }) { super(say); this.name = 'Problem'; this.say = say; this.yes = yes; }
}

export interface Command {
  /** The change of one more kind of thing (rows.ts), and words he may say for which one: the AI reads those in one short block. */ alter?: string;
  /** list, delete and copy of one more kind of thing, the same for all of them (rows.ts): the AI reads them together in one line. */ same?: string;
  /** area.verb, small letters: calendar.book */
  name: string;
  /** One plain sentence for the AI. */
  does: string;
  /** What it needs. A ? at the end of the name = may be missing. */
  needs?: Record<string, string>;
  /** The address it opens first. */
  screen?: string | ((a: Args) => string);
  /** Comes back with what really changed, or throws a Problem. */
  run: (a: Args, c: Ctx) => Promise<Done> | Done;
  /** Not open to clients yet: the honest sentence to say instead. */
  off?: string;
  /** Changes nothing, so there's nothing to take back. */
  looks?: boolean;
  /**
   * It works on one of these (src/tools/things): 'card', 'person', 'task', 'bill'... Then it works on some and on all of them too, without a word more in here:
   * "all", "the three late ones", "everybody from Monsey", "all but Weiss". It's run once for each, `by` holds that one's id. (TOOLS.md)
   */
  of?: string | ((a: Args) => string | undefined);
  /** Which need says the one: 'who' or 'what'. */
  by?: string;
  /** It does all of them itself, in one go (deal.move, automation.switch): then it's run once and hears which ones (`meantAll`, one.ts). */
  all?: boolean;
  /** What's true about them afterwards, for the sentence: "14 jobs [stand in Signed now]". */
  now?: string | ((a: Args, c: Ctx) => string);
}

export interface When { start: Date; end: Date; /** He named no time, so this one was picked: say it out loud. */ picked?: boolean }

export interface Ctx {
  /** Always fresh: call it again after a change. */
  store: () => Store;
  /** Changes data straight in the store, where there's no action for it. */
  patch: (p: Partial<Store>) => void;
  /** The contact he means. Throws a Problem when there's none, or only one that sounds alike. */
  find: (name: string) => Contact;
  /** The one he means, or a new contact with that name. Only for adding, booking and new deals. */
  make: (name: string, /** also when somebody sounds alike */ anew?: boolean | 'new') => Contact;
  /** The time he said, or a Problem with the reason and two free ones. Never another time without a word. */
  when: (words: string, o?: { minutes?: number; except?: string; was?: Date; /** only what stands with this one of his people counts as taken */ of?: string; /** two at the same hour are fine */ anyway?: boolean; /** The calendar it goes on: one with twelve tables is only full when all twelve are. */ cal?: Calendar }) => When;
  go: (path: string) => Promise<void>;
  hand: Hand;
  signal: AbortSignal;
}

export interface Hand {
  /** A finger on it, only for the eye. */ tap?(target: Target): Promise<boolean>;
  point: (t: Target) => Promise<boolean>;
  click: (t: Target) => Promise<boolean>;
  fill: (label: Target, value: string) => Promise<boolean>;
  drag: (from: Target, to: Target) => Promise<boolean>;
  ring: (t: Target) => Promise<boolean>;
  rest: () => void;
}

/** What runs the page. The engine never touches React or the router itself, so it can be tried without them. */
export interface Host {
  store: () => Store;
  /** Changes data straight in the store, without a small message on top. */
  patch: (p: Partial<Store>) => void;
  go: (path: string) => void;
  path: () => string;
  /** The part of the page the system lives in. */
  root: () => HTMLElement;
  /** On the empty canvas: the command's own piece comes before it does its work. What comes back is called when it's done. */
  before?: (command: string, args: Args) => Promise<(point?: Target) => void>;
  /** What he sees right now is there, whole and big enough: ''. Else what's wrong (frame/glass.ts). */
  shown?: () => Promise<string>;
}
