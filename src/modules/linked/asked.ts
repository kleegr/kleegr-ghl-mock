/** What he can ask in the AI app he already has, and what Kleegr gives back there: read out of the store, never written by hand. It can read nearly everything and book; it can't send, delete or move money. */
import { useStore, type StoreState } from '@/store/useStore';
import { openings } from '@/store/calendars';
import { dueOf } from '@/store/money';
import { DAY, addDays, nextOpen, startOfDay } from '@/data/hours';
import { fullName } from '@/utils';

export const APPS = ['Claude', 'ChatGPT'] as const;
export type AskedIn = (typeof APPS)[number];
export interface Row { id: string; left: string; right: string }
export interface Answer { says: string; rows: Row[]; /** It did something: a check mark stands before it. */ did?: boolean }
export interface Question { id: string; ask: string; answer: () => Answer }

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`, S = useStore.getState;
const hour = (t: string | number) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: new Date(t).getMinutes() ? '2-digit' : undefined });
const weekday = (t: number) => (startOfDay(t) === startOfDay(addDays(Date.now(), 1)) ? 'tomorrow' : new Date(t).toLocaleDateString('en-US', { weekday: 'long' }));

/** Who heard from us last and didn't answer, two days to three weeks ago. The biggest open job first. */
function quiet(s: StoreState) {
  const talk = new Map(s.conversations.filter((c) => !c.group).map((c) => [c.id, c.contactId])), last = new Map<string, (typeof s.messages)[number]>();
  for (const m of s.messages) { const id = talk.get(m.conversationId); if (!id || m.event || m.draft || m.channel === 'call') continue; const was = last.get(id); if (!was || m.createdAt > was.createdAt) last.set(id, m); }
  const worth = (id: string) => s.opportunities.reduce((n, o) => (o.contactId === id && o.status === 'open' ? Math.max(n, o.monetaryValue) : n), 0);
  return [...last].flatMap(([id, m]) => { const c = s.contacts.find((x) => x.id === id), days = Math.floor((Date.now() - +new Date(m.createdAt)) / DAY); return c && m.direction === 'outbound' && days >= 2 && days < 22 ? [{ c, days, worth: worth(id) }] : []; }).sort((a, b) => b.worth - a.worth || b.days - a.days);
}
function owe(s: StoreState) { return s.invoices.filter((v) => v.status !== 'draft' && dueOf(v) > 0).sort((a, b) => dueOf(b) - dueOf(a)).flatMap((v) => { const c = s.contacts.find((x) => x.id === v.contactId); return c ? [{ v, c }] : []; }); }
/** The next day that has something on it. */
function ahead(s: StoreState) {
  for (let i = 1, t = startOfDay(Date.now()); i < 8; i++) {
    const day = startOfDay(nextOpen(addDays(t, i))), on = (x: string) => startOfDay(new Date(x)) === day, name = (id?: string) => { const c = s.contacts.find((x) => x.id === id); return c ? fullName(c) : ''; };
    const l = [...s.appointments.filter((a) => on(a.startTime) && a.status !== 'cancelled' && !a.blocked).map((a) => ({ id: a.id, at: a.startTime, who: name(a.contactId) })), ...s.visits.filter((v) => on(v.start) && !v.anytime && v.status !== 'cancelled' && v.status !== 'invalid').map((v) => ({ id: v.id, at: v.start, who: name(s.jobs.find((j) => j.id === v.jobId)?.contactId) }))].filter((x) => x.who).sort((a, b) => +new Date(a.at) - +new Date(b.at)).filter((x, i, all) => all.findIndex((y) => y.who === x.who) === i);
    if (l.length) return { day, l };
  }
  return undefined;
}

/** The questions, in the order they come. Only the ones that have an answer in his business. */
export function questions(s: StoreState = S()): Question[] {
  const q = quiet(s), o = owe(s), d = ahead(s), out: Question[] = [], who = q[0]?.c ?? s.contacts[0], cal = s.calendars.find((c) => !c.off && c.kind !== 'class') ?? s.calendars[0];
  if (q.length > 1) out.push({ id: 'quiet', ask: 'Who didn\'t answer me?', answer: () => ({ says: `${q.length} of them. These first:`, rows: q.slice(0, 3).map((x) => ({ id: x.c.id, left: fullName(x.c), right: `${x.days} days` })) }) });
  const free = cal && who && openings(s, cal, { lead: 960, step: 60 }).find((x) => new Date(x.start).getHours() >= 9);
  if (free) out.push({ id: 'book', ask: `Put ${who.lastName || who.firstName} in for ${weekday(free.start)} at ${hour(free.start).replace(/ [AP]M/, '')}`, answer: () => { const now = S(); if (!now.appointments.some((a) => a.contactId === who.id && +new Date(a.startTime) === free.start)) now.addAppointment({ calendarId: cal.id, contactId: who.id, title: cal.name, startTime: new Date(free.start).toISOString(), endTime: new Date(free.end).toISOString(), location: '', ...(free.userId ? { userId: free.userId } : {}) }); return { says: 'Done. It stands in your calendar.', did: true, rows: [{ id: who.id, left: fullName(who), right: `${new Date(free.start).toLocaleDateString('en-US', { weekday: 'short' })} ${hour(free.start)}` }] }; } });
  if (o.length > 1) out.push({ id: 'owe', ask: 'Who owes me the most?', answer: () => ({ says: `${usd(o.reduce((n, x) => n + dueOf(x.v), 0))} is open. The biggest:`, rows: o.slice(0, 3).map((x) => ({ id: x.v.id, left: fullName(x.c), right: usd(dueOf(x.v)) })) }) });
  if (d) out.push({ id: 'day', ask: `What's on ${weekday(d.day)}?`, answer: () => ({ says: d.l.length > 3 ? `${d.l.length} customers. The first three:` : d.l.length === 1 ? 'One customer:' : `${d.l.length} customers:`, rows: d.l.slice(0, 3).map((x) => ({ id: x.id, left: x.who, right: hour(x.at) })) }) });
  return out;
}
/** The one he means by his own words. */
export const askedFor = (words: string, l = questions()): Question | undefined => { const w = words.toLowerCase(); if (!w) return undefined; const id = /owe|money|paid|pay|bill|invoice/.test(w) ? 'owe' : /\bput\b|book|schedule .* (for|on|in)|make an? appoint/.test(w) ? 'book' : /calendar|tomorrow|today|what'?s on|appointment|visit/.test(w) ? 'day' : 'quiet'; return l.find((q) => q.id === id); };
