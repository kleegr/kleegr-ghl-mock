/** What counts for all automations at once (Automations > Global Workflow Settings): the hours in which nothing goes out to a customer, and in whose name the rest does. */
import type { Contact, ID, User, Workflow } from '@/types';
import { addDays, at, overRest, startOfDay } from './hours';
import type { Pref } from './settings';

export interface Quiet { on: boolean; /** Minutes of the day. */ from: number; to: number; /** The days it begins on, 0 = Sunday. */ days: number[]; then: 'wait' | 'drop' }
export const QUIET = 'automation.quiet', FROM = { name: 'automation.from.name', number: 'automation.from.number', email: 'automation.from.email' } as const, SENDERS = 'automation.senders', OWNER = 'owner';
export const PLAIN: Quiet = { on: false, from: 1260, to: 480, days: [0, 1, 2, 3, 4, 5, 6], then: 'wait' };
type P = { prefs: Pref[] };
const pref = (s: P, id: string) => { const v = s.prefs.find((p) => p.id === id)?.value; return typeof v === 'string' ? v : ''; };
export function quietOf(s: P): Quiet { const v = pref(s, QUIET); if (!v) return PLAIN; try { return { ...PLAIN, ...(JSON.parse(v) as Partial<Quiet>) }; } catch { return PLAIN; } }
/** It's quiet at that moment: until when. 0 = messages may go. */
export function quietUntil(s: P, t = Date.now()): number {
  const q = quietOf(s); if (!q.on || q.from === q.to) return 0; let now = t;
  for (let i = 0; i < 8; i++) { const hit = [-1, 0].map((n) => { const day = addDays(startOfDay(now), n), a = at(day, q.from), b = at(q.to > q.from ? day : addDays(day, 1), q.to); return q.days.includes(new Date(day).getDay()) && now >= a && now < b ? b : 0; }).find(Boolean); if (!hit) break; now = hit; }
  return now === t ? 0 : overRest(now);
}
export const clockOf = (m: number) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${m % 1440 < 720 ? 'AM' : 'PM'}`;
const D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const quietWords = (q: Quiet) => `${clockOf(q.from)} to ${clockOf(q.to)}, ${q.days.length === 7 ? 'every day' : [...q.days].sort().map((d) => D[d]).join(', ')}`;

interface Who extends P { users: User[]; account: { name: string; email: string; phone: string }; phoneNumbers: { number: string }[] }
/** Who on the team a rule may write for. Nobody picked = everybody. */
export const sendersOf = (s: P): ID[] => pref(s, SENDERS).split(',').filter(Boolean);
export const mayWrite = (s: P, id: ID) => { const l = sendersOf(s); return !l.length || l.includes(id); };
export interface Sender { name: string; number: string; email: string; by?: ID; /** Why it isn't the one who was asked for. */ why?: string }
/** In whose name this rule writes to him: what stands on the rule, else what counts for all of them, else the business. */
export function senderOf(s: Who, w: Pick<Workflow, 'sender'>, c: Pick<Contact, 'ownerId'>): Sender {
  const want = w.sender?.name || pref(s, FROM.name), u = want === OWNER ? s.users.find((x) => x.id === c.ownerId) : s.users.find((x) => x.id === want || x.name.toLowerCase() === want.toLowerCase()), no = u && !mayWrite(s, u.id), name = no ? '' : u?.name ?? (want === OWNER ? '' : want);
  return { name: name || s.account.name, number: w.sender?.number || pref(s, FROM.number) || s.phoneNumbers[0]?.number || s.account.phone, email: w.sender?.email || pref(s, FROM.email) || s.account.email, ...(u && !no ? { by: u.id } : {}), ...(no ? { why: `${u.name} may not send, so it went out as ${s.account.name}` } : {}) };
}
