/**
 * WHAT HE ORDERS WINS OVER THE SHOW. He writes "send something to my customers" while a demonstration runs: it goes out, and what stands there then is his.
 *   his.ordered(t)   something was done for him since then
 *   his.asked()      something waits for his yes ("Send it?"), not longer than a minute
 *   his.answers(w)   this is his yes or no to that, and not a "go on" for the show
 */
import { Hands as Ask } from '@/assistant/ask/head';
import { onlyYes, type Talk } from '@/assistant/talk';

const now = () => performance.now(), talk = () => (globalThis as { klTalk?: Talk }).klTalk;
/** So long it's his, when he says nothing more. */ export const HIS = 20_000;
let open = -9999, fit = -9999, shows = -9999, seen = -9999, busy = -9999;
/** The question belongs to his order: it came within seconds of his word. One that a page of the show left behind waits for nobody (the show stood still for a minute behind one, Dec 27). */
const asked = (): boolean => { const o = Ask.offer; if (!o || Date.now() - o.at > 60_000) return false; const he = talk()?.times.he; if (he !== undefined && now() - he - (Date.now() - o.at) > 20_000) return false; open = now(); return true; };
export const his = {
  asked, /** It's at it for him, or it was a moment ago: that it's done is known a second later. */ busy: (): boolean => { if (talk()?.times.busy) busy = now(); return now() - busy < 1600; },
  /** When something was done for him last. */ last: (): number => { const t = talk(), made = t?.work.made ?? 0, looked = t?.work.looked ?? 0 /* what he asked to see is his as well: "show me the invoices" was gone half a second later (HANDS, Dec 27) */; return Math.max(t?.times.did ?? 0, made === shows ? 0 : made, looked === seen ? 0 : looked); },
  ordered: (since: number): boolean => { const did = his.last(); return did > Math.max(since, 0) && Math.abs(did - fit) > 1500; }, /** A scene of the show made something: that's nothing he ordered. */ shows: (): void => { shows = talk()?.work.made ?? -9999; seen = talk()?.work.looked ?? -9999; }, /** His trade came in: that's nothing he ordered. */ fits: (): void => { fit = now(); },
  /** The question may be gone already when his word gets here: it's being done. */ answers: (w: string): boolean => (asked() || now() - open < 2500) && (onlyYes(w) || /^\W*(?:no|nope|nah|not now|don'?t|cancel(?: it| that)?|leave it)\b.{0,16}$/i.test(w)),
  fresh: (): void => { open = fit = shows = seen = busy = -9999; },
};
