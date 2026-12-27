/**
 * A month of work of the two AIs, so that their pages, the logs and the answers of Ask AI have something to count:
 * calls the phone agent took and chats the front desk had, each one word by word. A booking stands on the calendar
 * as well: the talk is written around an appointment that is really there.
 */
import type { AgentSession, Appointment, Call, Channel, Contact, DemoData } from '@/types';
import { addDays, at, DAY, HOUR, isOpen, MIN, minuteOf, startOfDay, weekday, workday } from './hours';

type Line = { who: 'caller' | 'us'; text: string };
type Talk = { lines: string[]; summary: string; did: string[] };
/** What one kind of person wants, as a thing and in his own words. */
export type Wants = Record<string, [thing: string, asks: string]>;

const low = (s: string) => (/^[A-Z]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const dayOf = (t: number) => new Date(t).toLocaleDateString('en-US', { weekday: 'long' });
const hourOf = (t: number) => { const m = minuteOf(t), h = Math.floor(m / 60) % 12 || 12; return m % 60 ? `${h}:${String(m % 60).padStart(2, '0')}` : `${h}`; };
const full = (c: Contact) => `${c.firstName} ${c.lastName}`.trim();
const NO = ['No, thank you.', 'No, that\'s all. Thanks!', 'That\'s it. Thank you so much.', 'No, we\'re good.'];

export function withTalks(d: DemoData, wants?: Wants): DemoData {
  const now = Date.now(), firm = d.account.name, owner = d.users.find((u) => u.isCurrentUser)?.name.split(' ')[0] ?? 'the office', second = (d.users.find((u) => !u.isCurrentUser && !u.field) ?? d.users[0]).name.split(' ')[0];
  const person = new Map(d.contacts.map((c) => [c.id, c])), role = (c: Contact) => Object.keys(wants ?? {}).find((r) => c.tags.includes(r.toLowerCase()));
  const own = new Set([...d.calls, ...d.sessions].map((x) => x.contactId)), free = d.contacts.filter((c) => !own.has(c.id) && c.phone);
  /** What he says first, and what it is about. */
  const big = d.products.filter((p) => p.price > 0 && p.kind !== 'product' && p.type !== 'recurring');
  const need = (c: Contact, n: number, title?: string): [string, string] => {
    const r = role(c); if (wants && r) return [wants[r][0], wants[r][1].replace(/^Hi, (\w)/, (_, x: string) => [`Hi, ${x}`, x.toUpperCase(), `Hello, ${x}`, `Good morning, ${x}`][n % 4])];
    const s = low(title ?? 'a price'), one = (x: string) => (/^(a|an|the) /i.test(x) ? x : `a ${x}`.replace(/^a ([aeio])/i, 'an $1').replace(/^an? (\w+ (?:cleaning|work|help|installation)s?)$/, '$1')), p = low(big[(n * 5 + 1) % Math.max(1, big.length)]?.name ?? 'the work');
    return /estimate|price/i.test(s) ? [`a price for ${one(p)}`, [`Hi, what would ${one(p)} cost me? Can somebody come and look?`, `I need a price for ${one(p)}.`, `Hello, I'm looking for somebody who does ${one(p).replace(/^an? /, '')}s`.replace(/(ing|work|ion)s$/, '$1') + '.'][n % 3]] : [one(s), [`Hi, I need ${one(s)}. How soon can you come?`, `We need somebody for ${one(s)}, best this week.`, `Hello, do you have time for ${one(s)}?`][n % 3]];
  };
  const dates = d.appointments.filter((a) => { const t = +new Date(a.startTime); return a.contactId && person.has(a.contactId) && t < now + 4 * DAY && t > now - 29 * DAY && a.status !== 'cancelled' && (!wants || role(person.get(a.contactId)!) === Object.keys(wants)[0]); }).sort((a, b) => +new Date(b.startTime) - +new Date(a.startTime));

  /** Nobody reads the same line twice: what they asked for once or twice, after that what stands on the calendar. */
  const wished = new Map<string, number>(), told = (c: Contact, thing: string, title: string | undefined, day: string) => {
    const n = wished.get(thing) ?? 0; wished.set(thing, n + 1); const what = /^to (know|pick)\b/.test(thing) ? `wanted ${thing}` : `asked for ${thing}`;
    if (n && title && /^(ask|call|order|cabinets|delivery|picks for|buying)\b|inspection/i.test(title)) return `${full(c)} asked when it is. ${day}, and it stands on the calendar.`;
    return !title || n < 1 ? `${full(c)} ${what}. Booked for ${day}.` : n % 2 ? `${title}: booked with ${full(c)} for ${day}.` : `${full(c)} has a time, ${day}. ${title}.`;
  };
  const booked = (a: Appointment, c: Contact, n: number): Talk => {
    const t = +new Date(a.startTime), [thing, asks] = need(c, n, a.title), other = minuteOf(t) >= 660 ? t - 90 * MIN : t + 2 * HOUR, [x, y] = t < other ? [t, other] : [other, t];
    return { lines: [asks, `I can help with that. Is ${dayOf(t)} at ${hourOf(x)} or at ${hourOf(y)} better for you?`, n % 2 ? `${hourOf(t)} is good.` : `${dayOf(t)} at ${hourOf(t)}, perfect.`, `You're down for ${dayOf(t)} at ${hourOf(t)}${!wants && c.street ? `, ${c.street}` : ''}. The time comes by text in a minute. Anything else?`, NO[n % 4]], summary: told(c, thing, a.title, `${dayOf(t)} at ${hourOf(t)}`), did: ['Booked an appointment', 'Sent a text with the time'] };
  };
  const asked = (c: Contact, n: number): Talk => { const k = d.knowledge[n % Math.max(1, d.knowledge.length)]; return { lines: [k ? k.q : 'When are you open?', `${k ? k.a : 'Sunday to Thursday from 9 to 6.'} Can I do anything else for you?`, NO[(n + 1) % 4]], summary: `${full(c)} asked: "${k?.q ?? 'When are you open?'}" It knew the answer.`, did: ['Answered a question'] }; };
  const message = (c: Contact, n: number): Talk => { const w = n % 2 ? owner : second, about = ['the last bill', 'next week', 'something we talked about', 'a second address'][n % 4]; return { lines: [`Can I talk to ${w}?`, `${w} is with a customer right now. What can I pass on?`, `Just a call back, it's about ${about}.`, `I'm passing it on now, with your number. You get a call back today.`, 'Thanks.'], summary: `${full(c)} wants ${w} to call back about ${about}.`, did: ['Took a message', `Made a task for ${w}`] }; };
  const moved = (c: Contact, t: number, n: number): Talk => { const was = workday(1, t), next = workday(3, t); return { lines: [`I can't make it on ${dayOf(was)}. Can we do another day?`, `Of course. ${dayOf(next)} at 10 or at 2?`, n % 2 ? 'Two is good.' : 'Ten, please.', `Done, ${dayOf(next)} at ${n % 2 ? 2 : 10}. You get the new time by text.`], summary: `${full(c)} couldn't come on ${dayOf(was)}. Moved to ${dayOf(next)} at ${n % 2 ? 2 : 10}.`, did: ['Moved an appointment', 'Sent a text with the time'] }; };
  const billed = (c: Contact): Talk => ({ lines: ['Can you send me my bill again? I can\'t find it.', 'Sure, it\'s on its way to your phone right now.', 'Got it, thank you.'], summary: `${full(c)} needed the bill once more. It went out by text.`, did: ['Sent the bill again'] });
  const urgent = (c: Contact): Talk => ({ lines: ['It\'s urgent, I need somebody right now.', `I'm putting you through to ${owner}. One moment.`], summary: `${full(c)} had something urgent. Passed on to ${owner}, who picked up.`, did: [`Passed the call on to ${owner}`] });

  /** Spread over a month, a bit more in the last days. Every third one comes when the office is closed: that's what it's there for. */
  const when = (i: number, of: number, chat: boolean) => { const back = Math.round(29 * ((i + 0.4) / of) ** 1.25), day = addDays(startOfDay(now), -back), late = (i + (chat ? 1 : 0)) % 3 === 1; return weekday(Math.min(now - (25 + i * 9) * MIN, weekday(at(day, late ? 1110 + ((i * 47) % 170) : 550 + ((i * 83) % 500))))); };
  const bookings = Math.max(1, dates.length); let a = 0, f = 0; const step = [7, 5, 3].find((x) => free.length % x) ?? 1, somebody = () => free[(f++ * step + 2) % Math.max(1, free.length)] ?? d.contacts[f % d.contacts.length];
  const taken = new Set<string>();
  const make = (n: number, chat: boolean) => Array.from({ length: n }, (_, i) => {
    const kind = 'bqbmbdbqmb$bqbmub'[(i + (chat ? 3 : 0)) % 17]; let c = somebody(), t = when(i, n, chat), talk: Talk;
    let date = kind === 'b' ? dates[Math.floor((a++ * bookings) / 26) % bookings] : undefined; if (date && taken.has(date.id)) date = undefined; if (date) taken.add(date.id);
    // weeks ago somebody booked a time that has long passed: that one doesn't have to stand on the calendar any more
    if (kind === 'b' && !date && t < now - 6 * DAY) talk = booked({ startTime: new Date(at(workday(1 + (i % 3), t), 570 + (i % (new Date(workday(1 + (i % 3), t)).getDay() === 5 ? 3 : 5)) * 90)).toISOString(), title: d.appointments[i % Math.max(1, d.appointments.length)]?.title } as Appointment, c, i);
    else if (date) { c = person.get(date.contactId)!; const s = +new Date(date.startTime), day = workday(-(1 + (i % 3)), s); t = weekday(Math.min(now - (20 + i * 7) * MIN, s - 3 * HOUR, weekday(at(day, i % 3 === 1 ? 1120 + ((i * 41) % 150) : 555 + ((i * 71) % 470))))); talk = booked(date, c, i); }
    else talk = kind === 'm' ? message(c, i) : kind === 'd' ? moved(c, t, i) : kind === '$' ? billed(c) : kind === 'u' ? urgent(c) : asked(c, i);
    return { c, t, talk, i };
  });
  const line = (l: string[], from: 'us' | 'caller'): Line[] => l.map((text, j) => ({ who: (j % 2 === 0) === (from === 'us') ? 'us' : 'caller', text }));
  const calls: Call[] = make(27, false).map(({ c, t, talk, i }) => { const lines = line([isOpen(t) ? `${firm}, this is the office's AI. How can I help?` : `Thanks for calling ${firm}. The office is closed right now, and I can help. This is the office's AI.`, ...talk.lines], 'us'); return { id: `call_ai_${i + 1}`, contactId: c.id, direction: 'inbound', durationSec: 24 + lines.reduce((s, x) => s + Math.round(x.text.length / 9) + 3, 0), createdAt: new Date(t).toISOString(), ai: true, answeredBy: 'va_1', summary: talk.summary, did: talk.did, lines }; });
  const VIA: Channel[] = ['webchat', 'sms', 'webchat', 'instagram', 'webchat', 'facebook'];
  const chats: AgentSession[] = make(38, true).map(({ c, t, talk, i }) => { const lines = line(talk.lines, 'caller'); return { id: `ses_ai_${i + 1}`, agentId: 'ca_1', contactId: c.id, channel: VIA[i % 6], at: new Date(t).toISOString(), minutes: 2 + ((i * 3) % 7), messages: lines.length, did: talk.did.map((x) => x.replace('Passed the call on', 'Handed over')), lines }; });
  const voice: AgentSession[] = calls.map((c, i) => ({ id: `ses_v${i + 1}`, agentId: 'va_1', contactId: c.contactId, channel: 'call', at: c.createdAt, minutes: Math.max(1, Math.round(c.durationSec / 60)), messages: c.lines!.length, did: c.did!, callId: c.id }));
  const all = [...d.calls, ...calls].sort((x, y) => +new Date(y.createdAt) - +new Date(x.createdAt)), month = new Date(now).getMonth(), spoken = all.filter((c) => c.ai && new Date(c.createdAt).getMonth() === month).reduce((s, c) => s + c.durationSec, 0) / 60;
  return { ...d, calls: all, sessions: [...d.sessions, ...voice, ...chats].sort((x, y) => +new Date(y.at) - +new Date(x.at)), aiUsage: { ...d.aiUsage, used: d.aiUsage.used.map((u) => (u.name === 'Phone' ? { ...u, amount: Math.round(spoken * 12) / 100 } : u.name === 'Chats' ? { ...u, amount: Math.round(chats.filter((c) => new Date(c.at).getMonth() === month).reduce((s, c) => s + c.messages, 0) * 2) / 100 } : u)) } };
}
