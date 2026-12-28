/**
 * THREE ROWS OF BEATS, ONE ENGINE (show-demo/ONE-MIND.md, Dec 27, 6:47 PM). The one who talks plays them: start, next, back, stop. One beat = one page, one thing that really happens there, and it stays until the next one is asked for. Nothing here
 * goes on by itself and nothing here says a word: a beat gives back what happened, what it means for him, and the one thing worth finding out from him now.
 *   ride.ts   all of Kleegr, while one gets to know him        built.ts   his Kleegr comes together        his.ts   one customer of his, from the first message to the money
 */
import type { Notes } from '../index';

/** What the engine needs from whoever plays it (src/mind/types.ts, ToolCtx, has all of it). */
export interface Ctx { signal: AbortSignal; go(path: string): Promise<void>; clear(): Promise<void>; light(at: string | { id: string } | { text: string }): Promise<boolean>;
  /** What happened is known before the light stands on it: whoever waits doesn't have to wait for the light (play.ts puts it in). */ tell?(w: string): string }
/** How he takes part: what he'd answer, who gets it, what he charges. */
export interface Part { words?: string; who?: string; amount?: string | number }
export interface Beat {
  id: string; page: string; /** In five words, for whoever leads over to it: "it goes on his board". */ name: string;
  /** Does it, on the page. Comes back with what really happened, '' = it didn't work. */ do(c: Ctx, p: Part): Promise<string>;
  /** A call goes on from the beat before: nothing gets closed. */ keeps?: boolean; /** It takes longer than a second: what one sees coming up, for whoever talks meanwhile. */ will?(): string;
  /** He's back at it: the page once more, with what stands there already. Missing: `do` once more. */ again?(c: Ctx): Promise<string>;
  /** What it means for him, as a fact. */ say(): string;
  /** One thing to find out from him. '' = he told it already. */ asks?(): string;
  /** How he can take part in the NEXT one. */ can?(): string;
}
/** What goes wrong by him, as a guess only his trade knows, and the order that shows it going away. */ export interface Guess { it: string; show: string }
/** Where the words of an order belong (mind/tools/do.ts). */ export const FIELDS: Record<string, string> = { write: 'words', customer_writes: 'words', mass_text: 'words', make_rule: 'words', remind: 'words', make_list: 'what', customer_signs: 'what', send_bill: 'what' };
/** What a beat gives back, on top of what one sees. */
export interface Told { ok: boolean; did: string; why?: string; say?: string; later?: string; /** Once in the ride, in place of a question. */ guess?: Guess; beat: { n: number; of: number; asks?: string; can?: string; next?: string; over?: boolean } }

/** Where it stands: on the board of his trade, step after step, by its name or by its number. */
export type Step = number | RegExp;
/** One customer of a trade and what becomes of it. {when} the hour that's free, {who} who gets it, {sum} the total, {day} its day. No "he" and no "she" about anybody: the names change. */
export interface Tale {
  id: string; /** Which businesses: their Kleegr (the key), or a word of what he does. */ kits?: string[]; hears?: RegExp;
  /** Who comes. The first one who isn't one of his people. */ who: [first: string, last: string][]; /** A store or an office writes, not a person. */ firm?: string;
  in: { way: 'whatsapp' | 'call' | 'sms' | 'email'; says: string; subject?: string; /** A photo goes along, when there's a real one of it. */ pic?: string; /** What stands about them on their page then. */ about: Record<string, string> };
  /** A case he told himself (scene.ts): when it came in, when somebody is there, and the hour in his words. */ from?: number; at?: number; hour?: string; /** They only ask how it stands, or it changes: settled, and no bill. */ quick?: boolean;
  answer: string; yes: string; /** When it was a call: the WhatsApp that goes out after it, and what comes back. */ after?: [out: string, back: string];
  card: string; /** Which of his boards. Nothing said: the first. 'tickets': the board of what's broken. */ board?: RegExp | 'tickets'; steps: { new: Step; yes: Step; /** Nobody looked whether the second one is true after a yes: only when its name says so. */ says?: boolean; done: Step; paid: Step };
  /** Who has it, where it stands, and when: the next free hour today, or a working day. */ has: { on: 'crew' | 'calendar' | 'tasks'; calendar?: /** By its name, or which one of them. */ RegExp | number; who?: RegExp; title: string; soon?: boolean; hour?: number; minutes?: number };
  /** The WhatsApp that says that all is set. Nothing said: by where it stands. */ sure?: string; /** When that is: "three weeks later". */ later?: string; /** They sit at a desk: nobody presses done on a phone on the road. */ desk?: boolean; done: string; bill: [name: string, price: number, qty?: number][]; /** Who gets the bill, when it isn't the one who wrote. */ payer?: string; /** The whole of it, when the bill is a part. */ worth?: number;
  /** The end: five stars, or they come back for the same. */ end: { stars: string } | { again: string };
  /** What each beat means for him, seven of them: in, answered, card, has, bill, paid, end. */ say: [string, string, string, string, string, string, string];
}
export type { Notes };
