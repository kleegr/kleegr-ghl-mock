/** What the pieces of the AI show in each business: which price to ask for, how one says yes, which talk of last night. */
import type { AgentSession } from '@/types';
import type { StoreState } from '@/store/useStore';
import { one, priceOf } from './knowledge/build';
import type { Said } from './TalkDrawer';

/** "How much is a bathroom?": the service everybody in that trade is asked about, else one with a short name that isn't one of the dearest. */
const KNOWN = /^(bathroom|boiler service|car charger|leak repair|lost key|home|personal return|filling|winter coat|cut|oil change|an hour|appraisal|lunch buffet|warehouse worker)$/i;
export function askPrice(s: Pick<StoreState, 'products' | 'account'>): string {
  const l = s.products.filter((p) => p.price > 0), service = l.filter((p) => p.kind === 'service'), short = service.filter((p) => one(p.name, s.account.trade)).sort((x, y) => x.price - y.price), p = service.find((x) => KNOWN.test(x.name)) ?? short[Math.floor(short.length / 3)] ?? service[0] ?? l[0]; return p ? priceOf(p.name, s.account.trade) : 'How much is it?';
}
/** Yes and no, in the words that fit the question. */
export function yesNo(q: string): [string, string] { const w = q.trim().toLowerCase(), on = (yes: string, no: string): [string, string] => [`Yes, ${yes}.`, `No, ${no}.`]; return /^(do|does) you\b/.test(w) ? on('we do', 'we don\'t') : /^can (you|we)\b/.test(w) ? (w.startsWith('can you') ? on('we can', 'we can\'t') : on('you can', 'you can\'t')) : /^can (i|my)\b/.test(w) ? on('you can', 'you can\'t') : /^can\b/.test(w) ? on('it can', 'it can\'t') : /^(is|are) there\b/.test(w) ? on('there is', 'there isn\'t') : /^is\b/.test(w) ? on('it is', 'it isn\'t') : ['Yes.', 'No.']; }
export const saidIn = (s: Pick<StoreState, 'calls'>, x: AgentSession): Said[] => (s.calls.find((c) => c.id === x.callId)?.lines ?? x.lines ?? []).map((l) => ({ who: l.who === 'us' ? 'us' : 'them', text: l.text }));
/** The newest one it had when the office was closed, best one that ended on the calendar. */
export const night = (s: StoreState): AgentSession | undefined => { const late = s.sessions.filter((x) => { const d = new Date(x.at), h = d.getHours(); return h >= 18 && d.getDay() < 5 && saidIn(s, x).length > 3; }), good = (x: AgentSession) => x.did.some((d) => /^Booked/i.test(d)); return late.find((x) => good(x) && Date.now() - +new Date(x.at) < 8 * 864e5) ?? late.find(good) ?? late[0] ?? s.sessions.find((x) => saidIn(s, x).length > 3); };
