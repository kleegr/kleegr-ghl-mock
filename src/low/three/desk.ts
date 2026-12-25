/**
 * YOUR DESK, idea C for the space under the desktop (demo-system/FOUR.md). What lies on his desk today, in the words of his trade: a WhatsApp nobody answered, a missed call, a yellow
 * note, a bill nobody paid, a list in a spreadsheet. Each paper knows the orders that make a real thing out of it in the Kleegr above, and every name on it is somebody who stands there.
 * Nothing is asked and nothing has to be done in an order: he throws up whichever he likes.
 */
import { exampleOf, type Step } from '@/data/industries/example';
import { templates } from '@/data/industries/templates';
import { isLate, isOpen } from '@/modules/payments/lib/words';
import { given } from '@/store/ai';
import { dueOf } from '@/store/money';
import { hisWords } from '@/store/parts';
import { useStore } from '@/store/useStore';
import type { Contact } from '@/types';

export type Order = [name: string, args: Record<string, string>];
/** An order, or one that's only known when it's its turn. Nothing back: it isn't needed any more. */
export type Turn = Order | (() => Promise<Order | undefined>);
export type Look = 'chat' | 'call' | 'note' | 'bill' | 'sheet' | 'blank';
export interface Paper { id: string; look: Look; /** Whose, small on top of it. */ who: string; words: string; /** Rows of the spreadsheet. */ rows?: string[]; orders: Turn[]; /** What's going on while it takes a while: a whole talk is eight seconds. */ now?: string; /** What came of it, once it stands there: six words or so. */ then: () => string }

/** What a trade has lying around: the yellow note, why somebody called, and a WhatsApp of its own when the example of the day (data/industries/example.ts) isn't one. */
interface Mess { note: string; call: string; /** What goes back to them by itself, what they say to it, and the end of it: always about what stands on the paper. */ back: [string, string, string]; /** Who stands in his spreadsheet, when his Kleegr has no better word than "people". */ list?: string; chat?: { lines: string[]; orders: (h: Here) => Order[] } }
const MESS: Record<string, Mess> = {
  construction: { note: 'price for {x}, new kitchen', call: 'When do my windows come in?', back: ['I look it up. Which house is it?', 'The one on Union Road', 'Got it. You get the date today.'] }, 'home-services': { note: 'call {x} back', call: 'My AC is blowing warm air.', back: ['Is it all day, or only in the afternoon?', 'All day long', 'Good to know. You get a text when somebody can come.'] }, electricians: { note: '{x}: price for a car charger', call: 'My breaker keeps tripping.', back: ['Is it one breaker, or more of them?', 'Only the one in the kitchen', 'Good. You get a text with the day and the hour.'] },
  staffing: { note: '{x}: two didn\u2019t show up', call: 'I\u2019m looking for work. Can I start Monday?', back: ['What work did you do until now?', 'Packing, two years', 'Good. The office calls you today about Monday.'] }, 'property-management': { note: 'new lock for {x}', call: 'When do I get my deposit back?', back: ['Which apartment was it, and when did you move out?', '3A, last week', 'Thank you. The office tells you the day today.'] }, insurance: { note: '{x} renews next week', call: 'I bought a car. Am I covered?', back: ['Which car is it, and from which day?', 'A Honda, from today', 'Got it. You get your answer today.'] },
  accounting: { note: 'ask {x} for the 1099', call: 'Is my return ready?', back: ['Your own, or the one for the business?', 'The one for the business', 'Thank you. You get your answer today.'] }, 'medical-dental': { note: 'call the insurance for {x}', call: 'Can I come in today?', back: ['Is it urgent, or a checkup?', 'A checkup', 'Good. You get a time by text.'] }, 'law-firm': { note: 'call {x} about the will', call: 'I got a letter from the court.', back: ['Can you send a picture of it?', 'Yes, I send it right now', 'Thank you. A lawyer reads it today.'] },
  'real-estate': { list: 'buyers', note: 'keys for {x}, corner house', call: 'Is the corner house still for sale?', back: ['It is. When do you want to see it?', 'Sunday afternoon', 'Good. You get the hour by text.'], chat: { lines: ['> Can we see 40 Orchard Street this week?', 'Of course. Mornings, or after work?', '> After work is better', 'Good. You get the day and the hour in a minute.'], orders: (h) => [['calendar.book', { who: h.a, what: 'Showing, 40 Orchard Street' }]] } },
  mortgage: { list: 'borrowers', note: '{x}: lock the rate', call: 'What\u2019s my rate today?', back: ['How much is the loan, and for which town?', '400,000, a house in Monsey', 'Thank you. You get today\u2019s rate from the office.'], chat: { lines: ['> Hi, is my loan approved yet?', 'Almost. The bank needs one more thing: your last pay stub. A picture is enough.', '> Here it is, just took a picture', 'Thank you. It goes to the bank today.'], orders: (h) => [['task.add', { what: `Pay stub of ${h.a} is here, send it to the bank`, who: h.office, about: h.a, when: 'today' }]] } },
  'auto-repair': { note: '{x}: car is ready', call: 'How much are four tires?', back: ['Which car is it?', 'A minivan from 2019', 'Got it. You get the price today.'] }, 'e-commerce': { note: 'refund for {x}', call: 'Where is my package?', back: ['Is it the order from last week?', 'Yes, that one', 'Thank you. You get the tracking number today.'] }, retail: { note: 'put one away for {x}', call: 'Do you have white shirts, size 14?', back: ['We do. How many do you need?', 'Three, please', 'Good. They wait for you at the register.'] }, restaurant: { note: '{x}: party of forty', call: 'A table for six tonight?', back: ['Gladly. What time?', '7:30', 'Good. You get a yes by text.'] }, 'salon-spa': { note: '{x}: it\u2019s ready', call: 'Can I come before the wedding?', back: ['Of course. When is the wedding?', 'Next Wednesday', 'Good. You get a time by text.'] },
};
const ANY: Mess = { note: 'call {x} back', call: 'Can you call me back today?', back: ['Gladly. What is it about?', 'I need a price', 'Good. You get a call today.'], chat: { lines: ['> Hi, are you open this week? I need a price', 'We are. What is it for, and when do you need it?', '> For next week, if you can', 'Good. You get the price today.'], orders: (h) => [['task.add', { what: `Price for ${h.a}`, who: h.office, about: h.a, when: 'today' }]] } };

const S = useStore.getState, full = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : ''), first = (n: string) => n.split(' ')[0], WRITES = /^(task\.add|job\.plan|calendar\.book|paper\.make|invoice\.make|order\.make|deal\.move)$/;
/** People who are really there, nobody twice on one desk. `turn`: another desk of the same trade has other people on it. */
function here(turn: number) {
  const s = S(), busy = new Set(s.tasks.filter((t) => t.status === 'open').map((t) => t.contactId)), all = s.contacts.filter((c) => c.firstName && c.lastName && !c.dnd), calm = all.filter((c) => !busy.has(c.id)), from = calm.length > 12 ? calm : all, at = (n: number) => from[(n + turn * 5) % Math.max(1, from.length)], me = s.users.find((u) => u.isCurrentUser) ?? s.users[0];
  const office = s.users.find((u) => u.id !== me?.id && !u.field && /phone|office|desk|paper|order|tenant|register/i.test(u.title ?? '')) ?? s.users.find((u) => u.id !== me?.id && !u.field);
  return { s, a: full(at(3)), b: full(at(7)), c: full(at(11)), rows: [1, 5, 9].map((n) => full(at(n))), office: office ? first(office.name) : 'me' };
}
type Here = ReturnType<typeof here>;

/** Who got it, on which day: out of what really stands there now, never made up. */
const day = (t: string) => { const d = new Date(t), now = new Date(), h = d.getHours() % 12 || 12, m = d.getMinutes(), far = Math.round((new Date(t).setHours(0, 0, 0, 0) - now.setHours(0, 0, 0, 0)) / 864e5); return `${far === 0 ? 'today' : far === 1 ? 'tomorrow' : d.toLocaleDateString('en-US', { weekday: 'long' })} at ${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`; };
function outcome([name, args]: Order): string {
  const s = S(), c = s.contacts.find((x) => full(x) === args.who), newest = <T extends { id: string; createdAt?: string }>(l: T[]) => l[l.length - 1];
  if (name === 'job.plan' && c) { const jobs = new Set(s.jobs.filter((j) => j.contactId === c.id).map((j) => j.id)), v = newest(s.visits.filter((x) => jobs.has(x.jobId) && x.status !== 'cancelled')), man = s.users.find((u) => v?.userIds?.includes(u.id)); if (v) return man && !man.isCurrentUser ? `${first(man.name)} goes ${day(v.start)}.` : `it\u2019s set for ${day(v.start)}.`; }
  if (name === 'calendar.book' && c) { const v = newest(s.appointments.filter((x) => x.contactId === c.id && x.status !== 'cancelled')); if (v) return `booked, ${day(v.startTime)}.`; }
  if (name === 'task.add') return args.who === 'me' ? 'it\u2019s on your list for today.' : `it\u2019s on ${args.who}\u2019s list for today.`;
  if (name === 'order.make') return 'sold, and paid.'; if (name === 'invoice.make') return 'the bill is out.'; if (name === 'paper.make') return 'it\u2019s on paper.'; if (name === 'deal.move') return 'it moves on.';
  return 'answered.';
}

/** He pressed the next paper already: what of this talk doesn't stand there yet goes in at once, so nothing he threw up is lost. `from`: how many messages there were before it. */
export function finishTalk(args: Record<string, string>, from: number): void {
  const s = S(), c = s.contacts.find((x) => full(x) === args.who); if (!c) return; const channel = /text|sms/i.test(args.channel ?? '') ? 'sms' as const : 'whatsapp' as const, agent = s.chatAgents[0]?.name ?? 'Front desk'; given.add(c.id);
  for (const l of args.lines.split('|').map((x) => x.trim()).filter(Boolean)) { const his = l.startsWith('>'), w = l.replace(/^>\s*/, '').replace(/\s*\[[^\]]+\]$/, ''); if (S().messages.slice(from).some((m) => m.body === w)) continue; if (his) S().hear(c.id, w, { channel }); else S().write(c.id, w, { channel, auto: agent }); }
  setTimeout(() => given.delete(c.id), 400);
}
/** The first thing the customer writes, the way it lies on the desk. */
const opener = (lines: string) => { const l = lines.split('|').map((x) => x.trim()).find((x) => x.startsWith('>')) ?? ''; const w = l.replace(/^>\s*/, '').replace(/^hi,?\s*/i, ''); return w ? w[0].toUpperCase() + w.slice(1) : ''; };
export const keyNow = () => S().plan.kit ?? '';
export const nameOf = (key: string) => templates().find((t) => t.key === key || t.also?.some((a) => a.key === key))?.short ?? '';

/** What lies there right now. */
export function deskOf(key: string, turn = 0): Paper[] {
  const h = here(turn), m = MESS[key] ?? (key === 'solo-contractor' ? MESS.construction : ANY), id = (x: string) => `${key || 'any'}-${turn}-${x}`, out: Paper[] = []; if (!h.a) return out;
  // the WhatsApp: a whole short talk, and what grows out of it
  const day_ = MESS[key]?.chat ? undefined : exampleOf(key), from = day_?.steps.findIndex((x) => x.run[0] === 'message.talk') ?? -1, steps: Step[] = day_ && from >= 0 ? day_.steps.slice(from) : [], next = steps.slice(1).filter((x) => WRITES.test(x.run[0])).slice(0, 2), own = MESS[key]?.chat ?? (steps.length ? undefined : ANY.chat);
  if (own) out.push({ id: id('chat'), look: 'chat', who: h.a, words: opener(own.lines.join('|')), now: `Kleegr answers ${first(h.a)}.`, orders: [['message.talk', { who: h.a, lines: own.lines.join(' | ') }], ...own.orders(h)], then: () => outcome(own.orders(h).slice(-1)[0]) });
  else out.push({ id: id('chat'), look: 'chat', who: steps[0].run[1].who, words: opener(steps[0].run[1].lines), now: `Kleegr answers ${first(steps[0].run[1].who)}.`, orders: [steps[0], ...next].map((x) => x.run as Order), then: () => outcome((next.slice(-1)[0] ?? steps[0]).run as Order) });
  const taken = out[0].who, other = (n: string, or: string) => (n === taken ? or : n), b = other(h.b, h.rows[0]), c = other(h.c, h.rows[1]);
  // the missed call: it stands in their talk, and the answer goes out by itself, about what they called for. The whole of it is told here, so nobody else answers in between
  out.push({ id: id('call'), look: 'call', who: b, words: m.call, now: `Kleegr writes back to ${first(b)}.`, orders: [async () => { S().addCall({ contactId: h.s.contacts.find((x) => full(x) === b)!.id, direction: 'missed', durationSec: 0, summary: 'Missed call', voicemailTranscript: m.call }); useStore.setState((x) => ({ conversations: x.conversations.map((v) => (v.channel === 'call' && full(x.contacts.find((q) => q.id === v.contactId)) === b ? { ...v, channel: 'sms' as const } : v)) })); /* the answer is a text, not a call */ return ['message.talk', { who: b, channel: 'text', lines: [`Hi ${first(b)}, sorry we missed you. ${m.back[0]}`, `> ${m.back[1]}`, m.back[2]].join(' | ') }]; }], then: () => `${first(b)} has an answer.` });
  // the yellow note
  const note = m.note.replace('{x}', c); out.push({ id: id('note'), look: 'note', who: '', words: note, orders: [['task.add', { what: note[0].toUpperCase() + note.slice(1), who: h.office, about: c, when: 'today' }]], then: () => outcome(['task.add', { who: h.office }]) });
  // the bill nobody paid: the biggest late one that's really open in his Kleegr
  const owes = h.s.invoices.filter((v) => isOpen(v)).sort((x, y) => Number(isLate(y)) - Number(isLate(x)) || dueOf(y) - dueOf(x)).map((v) => ({ v, p: h.s.contacts.find((x) => x.id === v.contactId) })).filter((x) => x.p && !x.p.dnd && ![taken, b, c].includes(full(x.p)) && dueOf(x.v) > 0), late = owes[turn % Math.max(1, Math.min(4, owes.length))];
  if (late) out.push({ id: id('bill'), look: 'bill', who: full(late.p), words: `$${Math.round(dueOf(late.v)).toLocaleString('en-US')}`, orders: [['invoice.remind', { who: full(late.p), sure: 'yes' }]], then: () => `${late.p!.firstName} got a reminder.` });
  // the spreadsheet: his customers, in his trade's word for them
  const people = m.list ?? (hisWords(h.s).Contacts ?? 'customers').toLowerCase().replace(/^contacts$|.* and .*/, 'customers');
  out.push({ id: id('sheet'), look: 'sheet', who: `${people}.xlsx`, words: '', rows: h.rows, orders: [['record.make', { what: 'customers', how_many: '20' }]], then: () => `20 ${people}. you typed nothing.` });
  return out;
}
/** What he wrote on the empty one himself: an order when Kleegr knows it as one, otherwise a line on his list, like every note. */
export const hisOwn = (words: string, orders: Order[] | undefined, n: number): Paper => ({ id: `his-${n}`, look: 'note', who: '', words, orders: orders?.length ? orders : [['task.add', { what: words, who: 'me', when: 'today' }]], then: () => (orders?.length ? 'done.' : 'it\u2019s on your list for today.') });
/** Everything a paper does, one after the other. `run` gives back whether it worked; what came before a no stays. */
export async function play(p: Paper, run: (o: Order, n: number) => Promise<boolean>): Promise<boolean> {
  let n = 0; for (const x of p.orders) { const o = typeof x === 'function' ? await x() : x; if (!o) continue; if (!(await run(o, n))) return n > 0; n++; } return n > 0;
}
