/**
 * YOUR DESK, idea C for the space under the desktop (demo-system/FOUR.md). What lies on his desk today: big in front a WhatsApp in the words of a customer of his trade, and behind it a
 * missed call, "where is Klein holding?" on a yellow note, a bill nobody paid. Four, not more (Chaim says "less" about everything that's full). The WhatsApp goes the whole way: it's
 * answered, somebody has the job, the customer knows, and at the end that customer's own page stands there. Every name on a paper is somebody in the Kleegr above, and what the big line
 * says came of it is read out of what really stands there. Nothing is asked and nothing has an order: he takes whichever he likes.
 */
import { exampleOf, type Step } from '@/data/industries/example';
import { templates } from '@/data/industries/templates';
import { isLate, isOpen } from '@/modules/payments/lib/words';
import { given } from '@/store/ai';
import { dueOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { Contact } from '@/types';

export type Order = [name: string, args: Record<string, string>];
/** An order, or one that's only known when it's its turn. Nothing back: it isn't needed any more. */
export type Turn = Order | (() => Promise<Order | undefined>);
export type Look = 'chat' | 'call' | 'note' | 'bill';
export interface Paper {
  id: string; look: Look; /** Whose, small on top of it. */ who: string; words: string; orders: Turn[];
  /** The one line of the talk that shows it understands: it stands there big from the moment it's written above. */ knows?: string;
  /** What came of it, once it stands there: six words or so. */ then: () => string;
  /** Not a thing to do but something he asks, or what bothers him: that goes to her, as if he had said it. */ tell?: boolean;
}

/** What a trade has lying around: why somebody called, and a WhatsApp of its own when the example of the day (data/industries/example.ts) isn't one. */
interface Mess { call: string; /** What goes back to them by itself, what they say to it, and the end of it: always about what stands on the paper. */ back: [string, string, string]; chat?: { lines: string[]; orders: (h: Here) => Order[] } }
const MESS: Record<string, Mess> = {
  construction: { call: 'When do my windows come in?', back: ['I look it up. Which house is it?', 'The one on Union Road', 'Got it. You get the date today.'] }, 'home-services': { call: 'My AC is blowing warm air.', back: ['Is it all day, or only in the afternoon?', 'All day long', 'Good to know. You get a text when somebody can come.'] }, electricians: { call: 'My breaker keeps tripping.', back: ['Is it one breaker, or more of them?', 'Only the one in the kitchen', 'Good. You get a text with the day and the hour.'] },
  staffing: { call: 'I\u2019m looking for work. Can I start Monday?', back: ['What work did you do until now?', 'Packing, two years', 'Good. The office calls you today about Monday.'] }, 'property-management': { call: 'When do I get my deposit back?', back: ['Which apartment was it, and when did you move out?', '3A, last week', 'Thank you. The office tells you the day today.'] }, insurance: { call: 'I bought a car. Am I covered?', back: ['Which car is it, and from which day?', 'A Honda, from today', 'Got it. You get your answer today.'] },
  accounting: { call: 'Is my return ready?', back: ['Your own, or the one for the business?', 'The one for the business', 'Thank you. You get your answer today.'] }, 'medical-dental': { call: 'Can I come in today?', back: ['Is it urgent, or a checkup?', 'A checkup', 'Good. You get a time by text.'] }, 'law-firm': { call: 'I got a letter from the court.', back: ['Can you send a picture of it?', 'Yes, I send it right now', 'Thank you. A lawyer reads it today.'] },
  'real-estate': { call: 'Is the corner house still for sale?', back: ['It is. When do you want to see it?', 'Sunday afternoon', 'Good. You get the hour by text.'], chat: { lines: ['> Can we see 40 Orchard Street this week?', 'Of course. Mornings, or after work?', '> After work is better', 'Good. You get the day and the hour in a minute.'], orders: (h) => [['calendar.book', { who: h.a, what: 'Showing, 40 Orchard Street' }]] } },
  mortgage: { call: 'What\u2019s my rate today?', back: ['How much is the loan, and for which town?', '400,000, a house in Monsey', 'Thank you. You get today\u2019s rate from the office.'], chat: { lines: ['> Hi, is my loan approved yet?', 'Almost. The bank needs one more thing: your last pay stub. A picture is enough.', '> Here it is, just took a picture', 'Thank you. It goes to the bank today.'], orders: (h) => [['task.add', { what: `Pay stub of ${h.a} is here, send it to the bank`, who: h.office, about: h.a, when: 'today' }]] } },
  'auto-repair': { call: 'How much are four tires?', back: ['Which car is it?', 'A minivan from 2019', 'Got it. You get the price today.'] }, 'e-commerce': { call: 'Where is my package?', back: ['Is it the order from last week?', 'Yes, that one', 'Thank you. You get the tracking number today.'] }, retail: { call: 'Do you have white shirts, size 14?', back: ['We do. How many do you need?', 'Three, please', 'Good. They wait for you at the register.'] }, restaurant: { call: 'A table for six tonight?', back: ['Gladly. What time?', '7:30', 'Good. You get a yes by text.'] }, 'salon-spa': { call: 'Can I come before the wedding?', back: ['Of course. When is the wedding?', 'Next Wednesday', 'Good. You get a time by text.'] },
};
const ANY: Mess = { call: 'Can you call me back today?', back: ['Gladly. What is it about?', 'I need a price', 'Good. You get a call today.'], chat: { lines: ['> Hi, are you open this week? I need a price', 'We are. What is it for, and when do you need it?', '> For next week, if you can', 'Good. You get the price today.'], orders: (h) => [['task.add', { what: `Price for ${h.a}`, who: h.office, about: h.a, when: 'today' }]] } };

const S = useStore.getState, full = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : ''), first = (n: string) => n.split(' ')[0], WRITES = /^(task\.add|job\.plan|calendar\.book|paper\.make|invoice\.make|order\.make|deal\.move)$/;
/** People who are really there, nobody twice on one desk. `turn`: another desk of the same trade has other people on it. `not`: whoever lies there already. */
function here(turn: number, not: string[] = []) {
  const s = S(), busy = new Set(s.tasks.filter((t) => t.status === 'open').map((t) => t.contactId)), all = s.contacts.filter((c) => c.firstName && c.lastName && !c.dnd && !not.includes(full(c))), calm = all.filter((c) => !busy.has(c.id)), from = calm.length > 12 ? calm : all, at = (n: number) => from[(n + turn * 5) % Math.max(1, from.length)], me = s.users.find((u) => u.isCurrentUser) ?? s.users[0];
  const office = s.users.find((u) => u.id !== me?.id && !u.field && /phone|office|desk|paper|order|tenant|register/i.test(u.title ?? '')) ?? s.users.find((u) => u.id !== me?.id && !u.field);
  return { s, me, a: full(at(3)), b: full(at(7)), c: full(at(11)), office: office ? first(office.name) : 'me' };
}
type Here = ReturnType<typeof here>;

/** Where somebody is holding, and who has it, the way his own people say it: "With the bank. Malky has it." Out of the board, a job that's coming, an hour in the calendar. */
export function whereIs(id: string): string {
  const s = S(), who = (u?: string) => { const x = s.users.find((y) => y.id === u); return x ? (x.isCurrentUser ? 'You have it.' : `${first(x.name)} has it.`) : ''; }, o = s.opportunities.find((x) => x.contactId === id && x.status === 'open'), st = o && s.pipelines.find((x) => x.id === o.pipelineId)?.stages.find((x) => x.id === o.stageId)?.name;
  if (o && st) return `${st}. ${who(o.ownerId)}`.trim(); const jobs = new Set(s.jobs.filter((j) => j.contactId === id).map((j) => j.id)), next = <T extends { start: string }>(l: T[]) => l.filter((x) => +new Date(x.start) > Date.now()).sort((a, b) => +new Date(a.start) - +new Date(b.start))[0];
  const v = next(s.visits.filter((x) => jobs.has(x.jobId) && x.status !== 'cancelled')), man = s.users.find((u) => v?.userIds?.includes(u.id)); if (v) return man && !man.isCurrentUser ? `${first(man.name)} goes ${day(v.start)}.` : `It\u2019s set for ${day(v.start)}.`;
  const a = next(s.appointments.filter((x) => x.contactId === id && x.status !== 'cancelled').map((x) => ({ start: x.startTime }))); if (a) return `Comes ${day(a.start)}.`; const t = s.tasks.find((x) => x.contactId === id && x.status === 'open'); return t ? who(t.assigneeId) : 'All done. Nothing is open.';
}
/** Somebody he'd ask about: in the middle of the board, with one of his people, and nobody who lies on the desk already. */
function asked(s: ReturnType<typeof S>, turn: number, not: string[]): Contact | undefined {
  const b = s.pipelines[0], me = s.users.find((u) => u.isCurrentUser)?.id, n = (o: { stageId: string }) => b.stages.findIndex((x) => x.id === o.stageId), mid = (b?.stages.length ?? 0) / 2;
  const l = (b ? s.opportunities.filter((o) => o.pipelineId === b.id && o.status === 'open' && o.ownerId && o.ownerId !== me && n(o) > 0) : []).map((o) => ({ o, c: s.contacts.find((x) => x.id === o.contactId) })).filter((x) => x.c?.lastName && !not.includes(full(x.c))).sort((x, y) => Math.abs(n(x.o) - mid) - Math.abs(n(y.o) - mid)); return l[turn % Math.max(1, Math.min(4, l.length))]?.c;
}

/** Who got it, on which day: out of what really stands there now, never made up. */
const day = (t: string) => { const d = new Date(t), now = new Date(), h = d.getHours() % 12 || 12, m = d.getMinutes(), far = Math.round((new Date(t).setHours(0, 0, 0, 0) - now.setHours(0, 0, 0, 0)) / 864e5); return `${far === 0 ? 'today' : far === 1 ? 'tomorrow' : d.toLocaleDateString('en-US', { weekday: 'long' })} at ${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`; };
export function outcome([name, args]: Order): string {
  const s = S(), c = s.contacts.find((x) => full(x) === args.who), newest = <T extends { id: string; createdAt?: string }>(l: T[]) => l[l.length - 1];
  if (name === 'job.plan' && c) { const jobs = new Set(s.jobs.filter((j) => j.contactId === c.id).map((j) => j.id)), v = newest(s.visits.filter((x) => jobs.has(x.jobId) && x.status !== 'cancelled')), man = s.users.find((u) => v?.userIds?.includes(u.id)); if (v) return man && !man.isCurrentUser ? `${first(man.name)} goes ${day(v.start)}.` : `it\u2019s set for ${day(v.start)}.`; }
  if (name === 'calendar.book' && c) { const v = newest(s.appointments.filter((x) => x.contactId === c.id && x.status !== 'cancelled')); if (v) return `booked, ${day(v.startTime)}.`; }
  if (name === 'task.add') return args.who === 'me' ? 'it\u2019s on your list for today.' : `${args.who} has it.`;
  if (name === 'order.make') return 'sold, and paid.'; if (name === 'invoice.make') return 'the bill is out.'; if (name === 'paper.make') return 'it\u2019s on paper.'; if (name === 'deal.move') return 'it moves on.';
  return /^message\./.test(name) ? 'answered.' : 'done.';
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

/** The line of ours that shows it understood: what a good man at the phone says at once, and not "of course". */
const GENERAL = /^(?:of course|gladly|sure|yes|we (?:do|can)|almost|we\u2019re on|we're on|that['\u2019]s what|don['\u2019]t worry|good|thank|hi\b|i can|got it|it is)/i;
function knows(lines: string): string {
  const l = lines.split('|').map((x) => x.trim()).find((x) => x && !x.startsWith('>')) ?? '', parts = l.match(/[^.?!]+[.?!]+/g)?.map((x) => x.trim()) ?? [l], best = parts.find((x) => !GENERAL.test(x) && x.length > 13) ?? parts[parts.length - 1]; return best.length <= 58 ? best : best.split(/, (?:and )?/).pop()!;
}
/** The same talk with somebody else: their name, and where they live. */
function with_(o: Order, was: Contact | undefined, is: Contact | undefined): Order { if (!was || !is || was === is) return o; const swap = (x: string) => { let y = x.split(full(was)).join(full(is)); if (was.street && is.street) y = y.split(was.street).join(is.street); return y; }; return [o[0], Object.fromEntries(Object.entries(o[1]).map(([k, v]) => [k, swap(v)]))]; }

/** What lies there right now. `not`: people on papers that still lie there from before. */
export function deskOf(key: string, turn = 0, not: string[] = []): Paper[] {
  const h = here(turn, not), m = MESS[key] ?? (key === 'solo-contractor' ? MESS.construction : ANY), id = (x: string) => `${key || 'any'}-${turn}-${x}`, out: Paper[] = []; if (!h.a) return out;
  // the WhatsApp: a whole short talk, what grows out of it, and then the page of whoever wrote
  const day_ = MESS[key]?.chat ? undefined : exampleOf(key), from = day_?.steps.findIndex((x) => x.run[0] === 'message.talk') ?? -1, steps: Step[] = day_ && from >= 0 ? day_.steps.slice(from) : [], next = steps.slice(1).filter((x) => WRITES.test(x.run[0])).slice(0, 2), own = MESS[key]?.chat ?? (steps.length ? undefined : ANY.chat);
  const person = (n: string) => h.s.contacts.find((x) => full(x) === n), his = own ? undefined : person(steps[0].run[1].who), who = own ? h.a : turn || not.includes(full(his)) ? h.a : steps[0].run[1].who;
  const goes: Order[] = own ? [['message.talk', { who, lines: own.lines.join(' | ') }], ...own.orders(h)] : [steps[0], ...next].map((x) => with_(x.run as Order, his, person(who))), last = goes[goes.length - 1];
  out.push({ id: id('chat'), look: 'chat', who, words: opener(goes[0][1].lines), knows: knows(goes[0][1].lines), orders: [...goes, ['contact.open', { who }]], then: () => has(last, who) });
  const b = h.b === who ? h.c : h.b, c = asked(h.s, turn, [who, b, ...not]);
  // the missed call: it stands in their talk, and the answer goes out by itself, about what they called for. The whole of it is told here, so nobody else answers in between
  const says = [`Hi ${first(b)}, sorry we missed you. ${m.back[0]}`, `> ${m.back[1]}`, m.back[2]].join(' | ');
  out.push({ id: id('call'), look: 'call', who: b, words: '', knows: m.back[0], orders: [async () => { S().addCall({ contactId: h.s.contacts.find((x) => full(x) === b)!.id, direction: 'missed', durationSec: 0, summary: 'Missed call', voicemailTranscript: m.call }); useStore.setState((x) => ({ conversations: x.conversations.map((v) => (v.channel === 'call' && full(x.contacts.find((q) => q.id === v.contactId)) === b ? { ...v, channel: 'sms' as const } : v)) })); /* the answer is a text, not a call */ return ['message.talk', { who: b, channel: 'text', lines: says }]; }], then: () => `${first(b)} has an answer.` });
  // the question he asks all day (38 of 75 owners in the meetings, demo-system/STRUGGLES.md)
  if (c) out.push({ id: id('note'), look: 'note', who: '', words: `where is ${c.lastName} holding?`, orders: [['contact.open', { who: full(c) }]], then: () => whereIs(c.id) });
  // the bill nobody paid: the biggest late one that's really open in his Kleegr
  const owes = h.s.invoices.filter((v) => isOpen(v)).sort((x, y) => Number(isLate(y)) - Number(isLate(x)) || dueOf(y) - dueOf(x)).map((v) => ({ v, p: h.s.contacts.find((x) => x.id === v.contactId) })).filter((x) => x.p && !x.p.dnd && ![who, b, full(c), ...not].includes(full(x.p)) && dueOf(x.v) > 0), /** One bill, so what's on the paper is what they pay. */ one = owes.filter((x) => owes.filter((y) => y.p === x.p).length === 1), from_ = one.length ? one : owes, late = from_[turn % Math.max(1, Math.min(4, from_.length))];
  if (late) { const much = `$${Math.round(dueOf(late.v)).toLocaleString('en-US')}`, paid = () => S().invoices.find((x) => x.id === late.v.id)?.status === 'paid'; out.push({ id: id('bill'), look: 'bill', who: full(late.p), words: much, orders: [['invoice.remind', { who: full(late.p), sure: 'yes' }]], then: () => (paid() ? `${late.p!.firstName} paid. ${much}.` : `${late.p!.firstName} got a reminder.`) }); }
  return out;
}
/** Two short sentences: who has it, and that the customer knows. */
function has(o: Order, who: string): string {
  const s = S(), c = s.contacts.find((x) => full(x) === who), knew = ` ${first(who)} knows.`, jobs = new Set(s.jobs.filter((j) => j.contactId === c?.id).map((j) => j.id)), v = s.visits.filter((x) => jobs.has(x.jobId) && x.status !== 'cancelled').slice(-1)[0], man = s.users.find((u) => v?.userIds?.includes(u.id));
  if (o[0] === 'job.plan') return `${man && !man.isCurrentUser ? `${first(man.name)} has it.` : 'It\u2019s on your day.'}${knew}`; if (o[0] === 'task.add') return `${o[1].who === 'me' ? 'It\u2019s on your list.' : `${o[1].who} has it.`}${knew}`;
  if (o[0] === 'calendar.book') return `It\u2019s booked.${knew}`; if (o[0] === 'order.make') return `Sold and paid.${knew}`; if (o[0] === 'invoice.make') return `The bill is out.${knew}`; return `${first(who)} has an answer.`;
}

const ASKS = /\b(?:where|holding|status|how far)\b|^(?:when|what|is|did|does|has|how)\b/i;
/** Said about his day, and nothing anybody could go and do. */
const TELLS = /\?\s*$|^(?:i|we|my|our|it|there|nobody|no one|everybody|everyone|everything|nothing|people|customers|who|why|can|show)\b/i;
/** Whoever he means: a whole name, or a last or first name only one of them has. */
const meant = (w: string): Contact | undefined => { const l = ` ${w.toLowerCase().replace(/['\u2019]s\b/g, '').replace(/[^a-z\s-]/g, ' ').replace(/\s+/g, ' ')} `, s = S(), in_ = (n: string) => n.length > 2 && l.includes(` ${n.toLowerCase()} `); return s.contacts.find((c) => in_(full(c))) ?? s.contacts.filter((c) => in_(c.lastName ?? '')).sort((a, b) => Number(s.opportunities.some((o) => o.contactId === b.id && o.status === 'open')) - Number(s.opportunities.some((o) => o.contactId === a.id && o.status === 'open')))[0] ?? s.contacts.find((c) => in_(c.firstName ?? '')); };
/**
 * What he wrote himself. A question about somebody opens them and says where it is. An order is done. Another question, or "nobody pays me", is for the one who listens. And a thing to do
 * is off his desk too: somebody in his office has it, never "it's on your list" (STRATEGY, 5:23 PM: that was homework).
 */
export function hisOwn(words: string, orders: Order[] | undefined, n: number): Paper {
  const id = `his-${n}`, c = ASKS.test(words) ? meant(words) : undefined, to = here(0).office; if (c) return { id, look: 'note', who: '', words, orders: [['contact.open', { who: full(c) }]], then: () => whereIs(c.id) };
  const about = meant(words); if (orders?.length) return { id, look: 'note', who: '', words, orders, then: () => (orders.length === 1 ? outcome(orders[0]) : 'done.') };
  if (!about && (ASKS.test(words) || TELLS.test(words))) return { id, look: 'note', who: '', words, orders: [], tell: true, then: () => '' };
  return { id, look: 'note', who: '', words, orders: [['task.add', { what: words, who: to, when: 'today', ...(about ? { about: full(about) } : {}) }]], then: () => (to === 'me' ? 'it\u2019s on your list for today.' : `${to} has it.`) };
}
/** Everything a paper does, one after the other. `run` gives back whether it worked; what came before a no stays. */
export async function play(p: Paper, run: (o: Order, n: number) => Promise<boolean>): Promise<boolean> {
  let n = 0; for (const x of p.orders) { const o = typeof x === 'function' ? await x() : x; if (!o) continue; if (!(await run(o, n))) return n > 0; n++; } return n > 0;
}
