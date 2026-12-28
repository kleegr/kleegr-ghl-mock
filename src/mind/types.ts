/** The shapes all of the one mind's parts share (ONE-MIND.md, Dec 27). Word for word as in our own MIND-TOOLS.md. */

/** What stands on the glass right now, the way he reads it. Made by see() in src/mind/see.ts, never by hand. */
export interface Seen {
  /** '/opportunities' */ page: string;
  /** 'Opportunities, board "Jobs"' */ title: string;
  /** 5 to 10 readable things, top to bottom: 'New call: 4', 'Naftuli Einhorn, drain cleaning, $450' */ sees: string[];
  /** What the light points at. */ light?: string;
  /** What lies over the page: 'Naftuli Einhorn, his card'. Missing = nothing covers it. */ over?: string;
}
/** One step of a story, of the ride through all of Kleegr, or of building his (DIRECTOR). */
export interface Beat { n: number; of: number; /** ONE thing to find out from him now, as a thing, no question. */ asks?: string; /** How he can take part, and with which field it comes back. */ can?: string; /** What comes next, in five words. */ next?: string; /** The last one. */ over?: boolean; /** Nothing to ask him here: when he says nothing, this comes next by itself, as a call: 'story next'. */ goes?: string }
export type Result =
  | { ok: true; /** What really happened, plain words, 15 at most. */ did: string; now: Seen; /** A fact for this very moment, never a finished sentence to repeat. */ say?: string; /** Something bigger goes on behind it; when it's done: mind.done(text). */ later?: string; beat?: Beat; /** What it does with it: one line for right now. */ then?: string; /** `know` only. */ facts?: string[] }
  | { ok: false; /** Plain words he may hear. */ why: string; /** The nearest thing that does work, as a call: 'show customers'. */ instead?: string; now: Seen };

/** One tool file exports `tool`. It's on the list the model gets as soon as the file is there. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface Tool<A = any> {
  name: string; /** Short: every letter goes along with each answer. */ description: string;
  /** JSON schema, flat, enums where it can be, at most 6 fields. */ parameters: object;
  /** Throws nothing. More than 900 ms: give back `later` and go on behind it. */ run(a: A, c: ToolCtx): Promise<Result>;
  /** Nothing comes back into the talk after it (quiet), or only when nothing was said beside it (learned). */ silent?: 'always' | 'said';
}
export interface ToolCtx {
  /** He asks for something else: stop, leave nothing half done. */ signal: AbortSignal;
  /** What's known about him. */ him: Him;
  /** Opens a page and waits until it stands there. */ go(path: string): Promise<void>;
  /** Everything that covers the page away: windows, menus, a call, a piece. */ clear(): Promise<void>;
  /** The light on one thing. */ light(at: string | { id: string } | { text: string }): Promise<boolean>;
  /** One of the 1,500 commands on the real pages. */ run(command: string, args?: Record<string, unknown>): Promise<{ ok: boolean; did: string; say: string }>;
  /** What one sees this moment. */ see(): Seen;
  /** Waits until nothing moves any more (at most ms, 700 if nothing is said) and gives back see(). */ stands(ms?: number): Promise<Seen>;
}
/** What he told, only his own words. The card on the screen shows just this. */
export interface Him {
  /** 'Cell phone shop' */ does: string; /** ['Covers'] */ sells: string[]; /** '3 crew members' */ size: string;
  /** ['Customers call every day'], the newest first. */ troubles: string[]; /** ['Excel', 'WhatsApp'] */ uses: string[];
  name: string; company: string; /** Key in data/industries, '' = not known. */ trade: string;
  /** How a customer gets to him and what happens then, in his words. */ how?: string;
}
export const NOBODY: Him = { does: '', sells: [], size: '', troubles: [], uses: [], name: '', company: '', trade: '' };
/** The whole visit, for whoever keeps it. */
export interface Visit { him: Him; talk: { at: number; who: 'he' | 'you'; text: string }[]; shown: { at: number; page: string; did: string }[]; from: number; to: number }
