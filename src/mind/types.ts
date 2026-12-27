/** The shape of the tools and what they give back. Word for word out of MIND-TOOLS.md; lane MIND keeps it. */
/** What stands on the glass right now, the way he reads it. Made by see() in src/mind/see.ts, never by hand. */
export interface Seen {
  page: string;      // '/opportunities'
  title: string;     // 'Opportunities, board "Jobs"'
  sees: string[];    // 5 to 10 readable things, top to bottom: 'New call: 4', 'Estimate sent: 3', 'Naftuli Einhorn, drain cleaning, $450'
  light?: string;    // what the light points at
  over?: string;     // what lies over the page: 'Naftuli Einhorn, his card'. Missing = nothing covers it
}
export type Result =
  | { ok: true; did: string; now: Seen; say?: string; later?: string }
  | { ok: false; why: string; instead?: string; now: Seen };
// did      what really happened, done, plain words, 15 at most: 'WhatsApp from Rivky Stern came in: "Do you have the case for the S24?"'
// say      a fact for this very moment, never a finished sentence to repeat: 'he answers in the same line, the customer sees it on WhatsApp'
// later    something bigger goes on behind it: 'building his list of covers'. When it's done: mind.done(text)
// why      plain words he may hear: 'there is nobody called Weiss here'
// instead  the nearest thing that does work, as a call: 'show customers'

export interface Tool<A = Record<string, unknown>> {
  name: string; description: string;             // short: every letter goes along with each answer
  parameters: object;                            // JSON schema, flat, enums where it can be, at most 6 fields
  run(a: A, c: ToolCtx): Promise<Result>;        // throws nothing. More than 900 ms: give back `later` and go on behind it
}
export interface ToolCtx {
  signal: AbortSignal;                           // he talks into it, or asks for something else: stop, leave nothing half done
  him: Him;                                      // what's known about him (below)
  go(path: string): Promise<void>;               // opens a page and waits until it stands there
  clear(): Promise<void>;                        // everything that covers the page away: windows, menus, a call, a piece
  light(at: string | { id: string } | { text: string }): Promise<boolean>;   // the light on one thing
  run(command: string, args?: object): Promise<{ ok: boolean; did: string; say: string }>;   // one of the 1,500 commands on the real pages
  see(): Seen;                                   // what one sees this moment
  stands(ms?: number): Promise<Seen>;            // waits until nothing moves any more (at most ms, 700 if nothing is said) and gives back see()
}
/** What he told, only his own words. The card on the screen shows just this. useMind.getState().him */
export interface Him {
  does: string;            // 'Cell phone shop'
  sells: string[];         // ['Covers']
  size: string;            // '3 crew members'
  troubles: string[];      // ['Customers call every day'], the newest first
  uses: string[];          // ['Excel', 'WhatsApp']
  name: string; company: string;
  trade: string;           // key in data/industries, '' = not known
}
