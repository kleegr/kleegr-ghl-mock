/**
 * ONE CUSTOMER OF HIS, FROM THE FIRST MESSAGE TO THE MONEY (his own question at the glass, Dec 27, 6:34 PM: "let's say a job comes in, I want to understand where is it going, how does it come in"). In his own Kleegr, on the real pages: it comes in,
 * it's answered, it's on the board, somebody has it, the bill goes out, it's paid, and at the end the five stars. Everything in here is really done, once: whoever goes back or begins in the middle gets what's missing and nothing twice.
 */
import { BOOT_OK, S, after, comesUp, nap, pageOf } from './glass';
import { given } from '@/store/ai';
import { mailOf } from '@/data/addresses';
import { lit, quietly } from '@/acts/tour/her';
import { payWay } from '@/store/payWay';
import { spoken } from '@/store/base';
import { askOnce } from './ride';
import { about1 } from '@/mind/hero';
import { useCall } from '@/people/call';
import { useLive } from '@/people/live';
import type { Call, ID, Opportunity, User } from '@/types';
import { useStore } from '@/store/useStore';
import { STEP } from './scene';
import type { Beat, Ctx, Notes, Part, Step, Tale } from './types';

/** What was made for this one customer, by its id. */
export interface Made { tale: Tale; first: string; last: string; id: ID; payer?: ID; who?: User; at: number; words?: string; card?: ID; ticket?: ID; job?: ID; visit?: ID; date?: ID; task?: ID; bill?: ID; review?: ID; next?: ID; amount?: number; did: Set<string> }

/** When it is: somebody who's on the way comes at an hour, not on a day. */ const whenOf = (m: Made) => { const w = spoken(m.at); return m.tale.at ? w.replace(/^.*? at /, '') : w; }, hourAt = (m: Made) => (m.tale.at ? `at ${whenOf(m)}` : whenOf(m));
const usd = (x: number) => `$${x.toLocaleString('en-US', { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 })}`, up = (w: string) => w.replace(/^[a-z]/, (x) => x.toUpperCase()), MIN = 6e4;
/** Working days: Sunday to Thursday, Friday until noon. */
const works = (d: Date) => d.getDay() !== 6 && !(d.getDay() === 5 && d.getHours() > 11);
/** The next free hour: today when there's still time, else the next morning. */
export function slot(t: Tale['has'], now = Date.now()): number {
  if (t.soon) { const d = new Date(Math.ceil((now + 55 * MIN) / (30 * MIN)) * 30 * MIN); if (d.getHours() >= 8 && d.getHours() < 18 && new Date(now).getDate() === d.getDate() && works(d)) return +d; }
  for (let i = 1; ; i++) { const d = new Date(now); d.setDate(d.getDate() + i); d.setHours(t.hour ?? 9, 0, 0, 0); if (works(d)) return +d; }
}
const staff = () => S().users.filter((u) => !u.isCurrentUser), firstOf = (u?: User) => u?.name.split(' ')[0] ?? '';
/** Who of his people gets it: the one he names, else the one whose work it is. He's alone: he himself. */
const whoGets = (t: Tale, said = ''): User | undefined => { const w = said.trim().toLowerCase(), l = staff(); return (w ? l.find((u) => u.name.toLowerCase().includes(w) || w.includes(firstOf(u).toLowerCase())) : undefined) ?? (t.has.who ? l.find((u) => t.has.who!.test(u.title ?? '')) : undefined) ?? l[0] ?? S().users[0]; };
const linesOf = (m: Made): [string, number, number?][] => { const l: [string, number, number?][] = m.tale.bill.length ? m.tale.bill : ((p) => [[p[0]?.name ?? 'A case', p[0]?.price ?? 30, 40], [p[2]?.name ?? 'Another case', p[2]?.price ?? 25, 10]] as [string, number, number?][])(S().products.filter((x) => x.price > 0)); if (!m.amount) return l; if ((l[0][2] ?? 1) > 1) return [[l[0][0], m.amount]]; const rest = l.slice(1).reduce((t, [, p, q = 1]) => t + p * q, 0); return m.amount > rest ? [[l[0][0], Math.round((m.amount - rest) / (l[0][2] ?? 1) * 100) / 100, l[0][2]], ...l.slice(1)] : [[l[0][0], m.amount]]; };
export const sumOf = (m: Made): number => linesOf(m).reduce((t, [, p, q = 1]) => t + p * q, 0);
/** The names and the hour in a sentence. */
export const say = (m: Made, w: string): string => w.replace(/\{(\w+)\}/g, (_, k: string) => ({ first: m.first, last: m.last, who: firstOf(m.who) || 'your office', when: whenOf(m).replace(/:00(?= )/, ''), sum: usd(sumOf(m)) })[k] ?? '');
const full = (m: Made) => `${m.first} ${m.last}`;
/** What happened at two in the morning stands there with that hour, each thing a moment after the one before. From the bill on it's daytime again. */
const DAY = /^(?:done|bill|paid|end|card\.(?:done|paid))$/;
function stamps(m: Made, what: string, f: () => void): void {
  const from = m.tale.from; if (from === undefined || DAY.test(what)) { f(); return; } const old = new Set(S().messages.map((x) => x.id)), calls = new Set(S().calls.map((x) => x.id)); f(); const at = new Date(from + m.did.size * STEP).toISOString();
  useStore.setState((s) => ({ messages: s.messages.map((x) => (old.has(x.id) ? x : { ...x, createdAt: at })), calls: s.calls.map((x) => (calls.has(x.id) ? x : { ...x, createdAt: new Date(from).toISOString() })) }));
}
const once = (m: Made, what: string, f: () => void) => { if (m.did.has(what)) return; m.did.add(what); quietly(() => stamps(m, what, f)); };

/** Their hour, and when somebody stands there already, the next one that's free: two on top of each other look like a mistake. An hour they named themselves stays. */
function free(t: Tale, at: number, who?: User): number {
  if (t.has.on === 'tasks' || /\b(?:twelve|noon|morning|night|(?:by|at) (?:five|six|seven|eight|nine|ten|eleven|one|two|three|four|\d+))\b/i.test(`${t.in.says} ${t.answer} ${t.yes} ${t.has.title}`)) return at;
  const s = S(), long = (t.has.minutes ?? 60) * MIN, cal = calOf({ tale: t } as Made)?.id, busy = (t.has.on === 'crew' ? s.visits.filter((v) => who && v.userIds.includes(who.id)).map((v) => [+new Date(v.start), +new Date(v.end)]) : s.appointments.filter((a) => a.status !== 'cancelled' && (a.calendarId === cal || a.userId === who?.id)).map((a) => [+new Date(a.startTime), +new Date(a.endTime)]));
  for (const x of [0, 30, 60, 90, 120, -30, -60, 150, 180, 240, 300]) { const b = at + x * MIN, h = new Date(b).getHours(); if (h >= 8 && h < 18 && b > Date.now() && new Date(b).getDate() === new Date(at).getDate() && !busy.some(([f, e]) => f < b + long && e > b)) return b; }
  return at;
}
/** Somebody new, who isn't one of his people and doesn't stand in his Kleegr yet. */
export function comesNew(t: Tale): Made {
  const s = S(), taken = new Set(s.users.map((u) => firstOf(u))), here = new Set(s.contacts.map((c) => `${c.firstName} ${c.lastName}`)), [first, last] = t.who.find(([f, l]) => !taken.has(f) && !here.has(`${f} ${l}`)) ?? t.who.find(([f]) => !taken.has(f)) ?? t.who[0];
  const town = s.contacts.find((x) => x.town && x.zip && x.spot); let id = ''; const m: Made = { tale: t, first, last, id, at: t.at ?? free(t, slot(t.has), whoGets(t)), who: whoGets(t), did: new Set() };
  quietly(() => { id = S().addContact({ firstName: first, lastName: last, ...(t.firm ? { businessName: t.firm } : {}), email: mailOf(`${first} ${last}`), phone: '(845) 555-0147', tags: ['new'], source: t.in.way === 'call' ? 'Phone' : 'WhatsApp', customFields: {} } as never).id; if (town) S().updateContact(id, { town: town.town, zip: town.zip, spot: town.spot }); }); given.add(id); return { ...m, id };
}

// ── what happens, without a page ──
const RING = 'day_story';
const talkOf = (id: ID): ID | undefined => S().conversations.find((c) => c.contactId === id)?.id;
const comesIn = (m: Made) => once(m, 'in', () => { { /* he's the one it's about from now on, also when the visitor orders something himself */ const p = S().contacts.find((c) => c.id === m.id); if (p) about1(p, say(m, m.tale.has.title)); } const { in: i } = m.tale; if (i.way !== 'call') S().hear(m.id, i.says, { channel: i.way, ...(i.subject ? { subject: i.subject } : {}), ...(i.pic ? { attachments: [i.pic] } : {}) }); S().updateContact(m.id, { customFields: { ...i.about } }); });
const answers = (m: Made, words?: string) => once(m, 'answer', () => { m.words = (words ?? '').trim() || say(m, m.tale.answer); const { in: i } = m.tale;
  if (i.way === 'call') S().addCall({ contactId: m.id, direction: 'inbound', ai: true, answeredBy: S().voiceAgents[0]?.id, durationSec: 52, summary: i.says, lines: [{ who: 'caller', text: i.says }, { who: 'us', text: m.words }, { who: 'caller', text: say(m, m.tale.yes) }], did: ['Wrote it down', 'Set a time'] } as Omit<Partial<Call>, 'id'> & { contactId: ID });
  else S().write(m.id, m.words, { channel: i.way }); });
const saysYes = (m: Made) => once(m, 'yes', () => { useLive.setState((s) => { const typing = { ...s.typing }; delete typing[m.id]; return { typing }; }); const { in: i, after: a } = m.tale; if (i.way !== 'call') S().hear(m.id, m.words && m.words !== say(m, m.tale.answer) ? 'Perfect, thank you!' : say(m, m.tale.yes), { channel: i.way }); else if (a) { S().write(m.id, say(m, a[0]), { channel: 'whatsapp', auto: 'After the call' }); S().hear(m.id, say(m, a[1]), { channel: 'whatsapp' }); } });
const boardOf = (m: Made) => { const b = m.tale.board, l = S().pipelines; return (b instanceof RegExp && l.find((p) => b.test(p.name))) || l[0]; };
const stagesOf = (m: Made) => [...(boardOf(m)?.stages ?? [])].sort((a, b) => a.order - b.order), stepAt = (m: Made, s: Step) => { const l = stagesOf(m); return typeof s === 'number' ? l[Math.min(s, l.length - 1)] : l.find((x) => s.test(x.name)) ?? l[Math.max(0, l.length - 2)]; };
/** Where it goes when they said yes. A board without such a step: it stays where it is. */
const yesAt = (m: Made) => { const x = stepAt(m, m.tale.steps.yes); return m.tale.steps.says && x && !/\b(?:set|yes|time|comes|taken|order(?:ed)?|papers|book(?:ed)?|date|day|talk(?:ing)?|picked|approved|agreed|plan(?:ned)?|next|in work|called back|answered)\b/i.test(x.name) ? stepAt(m, m.tale.steps.new) : x; };
const STAGE = ['open', 'progress', 'progress', 'resolved'] as const;
const carded = (m: Made) => once(m, 'card', () => { const w = say(m, m.tale.card);
  if (m.tale.board === 'tickets') m.ticket = S().addTicket({ title: w, contactId: m.id, channel: 'whatsapp', priority: 'high' } as never).id;
  else { const b = boardOf(m), st = stepAt(m, m.tale.steps.new); if (b && st) m.card = S().addOpportunity({ name: w, contactId: m.id, pipelineId: b.id, stageId: st.id, monetaryValue: m.tale.worth ?? sumOf(m), source: 'WhatsApp' }).id; } });
const goesTo = (m: Made, to: 'yes' | 'done' | 'paid') => once(m, `card.${to}`, () => { if (m.ticket) { const s = m.tale.steps[to]; S().updateTicket(m.ticket, { stage: STAGE[typeof s === 'number' ? s : 1] as never, ...(to === 'yes' && m.who ? { assigneeId: m.who.id } : {}) }); return; } const st = to === 'yes' ? yesAt(m) : stepAt(m, m.tale.steps[to]), o = S().opportunities.find((x) => x.id === m.card) as Opportunity | undefined; if (o && st && o.stageId !== st.id) S().moveOpportunity(o.id, st.id); });
const calOf = (m: Made) => { const s = S(), k = m.tale.has.calendar; return (typeof k === 'number' ? s.calendars[k] : k && s.calendars.find((c) => k.test(c.name))) || s.calendars[0]; };
const has = (m: Made, who?: string) => { if (who) { const u = whoGets(m.tale, who); if (u && u.id !== m.who?.id) { m.who = u; if (m.did.has('has')) quietly(() => { if (m.visit) S().updateVisit(m.visit, { userIds: [u.id] }); if (m.date) S().updateAppointment(m.date, { userId: u.id } as never, { quiet: true }); if (m.task) S().updateTask(m.task, { assigneeId: u.id }); }); if (m.ticket) quietly(() => S().updateTicket(m.ticket!, { assigneeId: u.id })); } } once(m, 'has', () => {
  const h = m.tale.has, title = say(m, h.title), long = (h.minutes ?? 60) * MIN; if (h.on === 'tasks') { m.task = S().addTask({ title, dueDate: new Date(m.at).toISOString(), assigneeId: m.who?.id, contactId: m.id, priority: 'high', quiet: true } as never).id; return; }
  if (h.on === 'crew') { const j = S().addJob({ contactId: m.id, title, lines: linesOf(m).map(([name, rate, qty = 1]) => ({ name, rate, qty, kind: 'service' })) as never }); m.job = j.id; m.visit = S().addVisit({ jobId: j.id, start: m.at, minutes: h.minutes ?? 60, userIds: m.who ? [m.who.id] : [], title }).id; }
  else { const d = S().addAppointment({ calendarId: calOf(m)?.id ?? '', contactId: m.id, title, startTime: new Date(m.at).toISOString(), endTime: new Date(m.at + long).toISOString(), ...(m.who && !/^dr\./i.test(calOf(m)?.name ?? '') ? { userId: m.who.id } : {}) }); m.date = d.id; /* a doctor's calendar decides whose it is: the name said is the one it stands under */ m.who = S().users.find((u) => u.id === d.userId && !u.isCurrentUser) ?? m.who; } }); };
/** The yes, and what it sets off: four things nobody did by hand, each a line in the same talk (Chaim, Dec 24, 1:43 PM: "One after the other"). */
const FOUR: ((m: Made) => string)[] = [
  (m) => { carded(m); const w = m.ticket ? `On the list of what\u2019s open: ${say(m, m.tale.card)}` : `On the board: ${say(m, m.tale.card)}${m.tale.quick ? '' : `, ${usd(m.tale.worth ?? sumOf(m))}`}`; once(m, 'four.1', () => S().happened(m.id, m.ticket ? 'ticket' : 'deal', w, m.ticket ? { kind: 'ticket', id: m.ticket } : { kind: 'opportunity', id: m.card ?? '' })); return w; },
  (m) => { has(m); if (m.task) once(m, 'four.2', () => S().happened(m.id, 'job', `${firstOf(m.who) || 'Your office'} has it on the list: ${say(m, m.tale.has.title)}`)); return m.task ? `it stands on the list of ${firstOf(m.who) || 'your office'}` : `it stands in the calendar, ${hourAt(m)}`; },
  (m) => { const w = say(m, m.tale.sure ?? { crew: 'You\u2019re all set for {when}. You get a message when {who} is on the way.', calendar: 'You\u2019re all set for {when}. We remind you before. Something changes? Just answer here.', tasks: 'We\u2019re on it! You hear from us right here, the minute it\u2019s ready.' }[m.tale.has.on]); once(m, 'four.3', () => S().write(m.id, w, { channel: 'whatsapp', auto: 'By itself' })); return `${m.first} gets a WhatsApp: "${w}"`; },
  (m) => { const u = firstOf(m.who), w = m.task ? `A reminder is set for ${u || 'you'}, if it isn\u2019t done by tonight` : u ? `${u} has it ${m.tale.desk ? 'on the screen' : 'on the phone'}, with every word they wrote` : 'You have it on your phone, with every word they wrote'; once(m, 'four.4', () => S().happened(m.id, 'job', w)); return w; },
];
const four = (m: Made) => FOUR.forEach((f) => f(m));
const isDone = (m: Made) => once(m, 'done', () => { if (m.visit) S().updateVisit(m.visit, { status: 'completed' as never }); if (m.date) S().updateAppointment(m.date, { status: 'showed' } as never, { quiet: true }); if (m.task) S().moveTask(m.task, 'done'); goesTo(m, 'done'); });
const billed = (m: Made, amount?: string | number) => { const a = Number(String(amount ?? '').replace(/[^\d.]/g, '')); if (a > 0 && !m.did.has('bill')) m.amount = a; once(m, 'bill', () => { const t = m.tale; if (t.payer) { m.payer = S().addContact({ firstName: t.payer, lastName: '', email: 'bills@lincoln.example', phone: '(845) 555-0162', tags: ['owner'], source: 'Owner', customFields: {} } as never).id; given.add(m.payer); }
  m.bill = S().addInvoice({ contactId: m.payer ?? m.id, name: linesOf(m)[0][0], items: linesOf(m).map(([name, unitPrice, qty = 1]) => ({ name, unitPrice, qty })) }).id; S().sendInvoice(m.bill, { channel: 'whatsapp' as never }); }); };
const paid = (m: Made) => { once(m, 'paid', () => { if (m.bill) S().payInvoice(m.bill, payWay(m.bill)); }); goesTo(m, 'paid'); };
const ends = (m: Made) => once(m, 'end', () => { const e = m.tale.end; if ('stars' in e) { S().requestReview(m.id, { channel: 'sms', auto: 'Reviews' }); m.review = S().addReview({ contactId: m.id, rating: 5, text: e.stars }).id; } else { const b = boardOf(m), st = stepAt(m, m.tale.steps.new); if (b && st) m.next = S().addOpportunity({ name: say(m, m.tale.card), contactId: m.id, pipelineId: b.id, stageId: st.id, monetaryValue: sumOf(m), source: 'WhatsApp' }).id; } });
const total = (m: Made) => S().invoices.find((v) => v.id === m.bill)?.total ?? sumOf(m);
const hangsUp = () => { if (useCall.getState().call?.id === RING) useCall.setState({ call: null, open: false }); };
const line = (who: 'caller' | 'us', text: string) => useCall.setState((s) => (s.call?.id === RING ? { call: { ...s.call, lines: [...s.call.lines, { who, text }] } } : {}));

const low_ = (w: string) => w.replace(/^[A-Z](?=[a-z ])/, (x) => x.toLowerCase());
/** The eight of them. `n` is only for the words: how many people he has, what he said. */
export function beatsOf(m: Made, n: Notes, /** What was asked already. */ asked = new Set<string>()): Beat[] {
  const q = (id: string, w: string) => () => askOnce(id, w, n, asked);
  const t = m.tale, call = t.in.way === 'call', way = { whatsapp: 'WhatsApp', sms: 'A text', email: 'An email', call: 'A call' }[t.in.way], us = () => (staff().length ? firstOf(m.who) : 'You'), talk = () => talkOf(m.id), from = t.firm ? `${full(m)}, ${t.firm}` : full(m), s_ = (i: number) => () => say(m, t.say[i]);
  const tell = (c: Ctx, w: string) => c.tell?.(w) ?? w, last = () => S().messages.filter((x) => x.conversationId === talk()).at(-1)?.id ?? '', lit_ = async (c: Ctx, id = last()) => { await nap(70); await c.light({ id }).catch(() => false); }, /** The whole talk: what comes in after it must not stand there pale. */ talks = async (c: Ctx) => { await nap(40); await c.light('[data-tour="conversations.thread"]').catch(() => false); };
  const opens = async (c: Ctx) => { S().setFocus('conversation', m.id); await c.go('/conversations'); S().setFocus('conversation', m.id); };
  const before = (what: 'answer' | 'four' | 'card' | 'has' | 'bill' | 'paid' | 'end') => { const l: [string, () => void][] = [['answer', () => comesIn(m)], ['four', () => { hangsUp(); answers(m); saysYes(m); }], ['card', () => four(m)], ['has', () => { four(m); goesTo(m, 'yes'); }], ['bill', () => has(m)], ['paid', () => { isDone(m); if (!t.quick) billed(m); }], ['end', () => { if (!t.quick) paid(m); }]]; for (const [k, f] of l) { f(); if (k === what) return; } };
  const bill = async (c: Ctx) => { S().setFocus('invoice', m.bill); await c.go('/payments?tab=invoices'); S().setFocus('invoice', m.bill); return c.light('[data-tour="payments.invoiceDetail"]'); };
  const all: Beat[] = [
    { id: 'in', page: '/conversations', name: call ? 'the phone rings at his place' : 'a customer writes to him', async do(c) {
      if (call) { await c.go('/conversations'); if (!m.did.has('in') && !useCall.getState().call) { useCall.setState({ call: { id: RING, at: Date.now(), contactId: m.id, way: 'in', by: 'ai', state: 'rings', lines: [], voice: false, muted: false, held: false, guest: false, did: [], about: t.in.says } }); after(1300, () => { useCall.setState((s) => (s.call?.id === RING ? { call: { ...s.call, state: 'talks', since: performance.now() } } : {})); line('caller', t.in.says); }); comesIn(m); } return `${t.hour ? `it is ${t.hour}, and ` : ''}the phone rings: ${from}. Kleegr picks up by itself after one ring, and they say: "${t.in.says}"`; }
      await c.go('/conversations'); comesIn(m); S().setFocus('conversation', m.id); const w = tell(c, `${t.hour ? `it is ${t.hour}: ` : ''}${way} from ${from} came in just now: "${t.in.says}"`); await comesUp(c, () => pageOf(talk())); await lit_(c); return w; }, async again(c) { await opens(c); await lit_(c, talk()); return `back at the beginning: ${from} wrote "${t.in.says}"`; },
      say: s_(0), asks: q('ways', 'how his own customers reach him today'), can: () => (call ? 'ask what Kleegr should say to them on the phone, his words come back in words' : 'ask what he would write back, his words come back in words, and they really go out') },
    { id: 'answer', page: '/conversations', name: 'they get an answer', keeps: call, async do(c, p) {
      before('answer'); if (!pageOf(talk())) await opens(c); if (call) { if (useCall.getState().call?.id === RING) { answers(m, p.words); line('us', m.words ?? ''); after(1700, () => line('caller', say(m, t.yes))); after(3600, () => { hangsUp(); S().setFocus('conversation', m.id); void talks(c); }); after(4400, () => saysYes(m)); } else { answers(m, p.words); saysYes(m); S().setFocus('conversation', m.id); } return `${p.words ? 'he said what to say, and Kleegr said it' : 'Kleegr answered'} on the phone: "${m.words}", they said "${say(m, t.yes)}", and the call is over. Right after it a WhatsApp goes out${t.quick ? '' : ' with the time'}, and it stands in the same line as the call`; }
      const fresh = !m.did.has('answer'); answers(m, p.words); if (fresh) { after(700, () => useLive.setState((s) => ({ typing: { ...s.typing, [m.id]: '' } }))); after(2100, () => saysYes(m)); } const w = tell(c, `${p.words ? 'his own answer went out' : 'the answer went out'}: "${m.words}". Two seconds later ${m.first} writes back: "${m.words && m.words !== say(m, t.answer) ? 'Perfect, thank you!' : say(m, t.yes)}"`); await talks(c); return w; }, async again(c) { await opens(c); await talks(c); return `the talk with ${m.first} stands there again`; },
      say: s_(1), asks: q('busy', 'who answers by him when he is busy') },
    { id: 'four', page: '/conversations', name: 'four things happen by themselves', async do(c) {
      const fresh = !m.did.has('four.1'); before('four'); await opens(c); if (!fresh) return `the four lines stand there: ${FOUR.map((f, i) => `${i + 1}. ${f(m)}`).join('; ')}`; const w = FOUR.map((f, i) => { if (!i) return f(m); after(i * 1150, () => { f(m); }); return ''; });
      const did = tell(c, `they said yes, and four things happen by themselves, one after the other, in four seconds: 1. ${low_(w[0])}; 2. ${t.has.on === 'tasks' ? `${firstOf(m.who) || 'the office'} has it on the list` : `the hour stands in the calendar, ${hourAt(m)}`}; 3. ${m.first} gets a WhatsApp that all is set; 4. ${t.has.on === 'tasks' ? `a reminder is set for ${firstOf(m.who) || 'him'}, if it is not done by tonight` : `${firstOf(m.who) || 'he'} has it ${t.desk ? 'on the screen' : 'on the phone'} with every word`}. Nobody touched anything`); await talks(c); return did; }, async again(c) { await opens(c); await talks(c); return 'the four lines stand there again'; },
      say: () => 'each of these is a call or a note somebody makes by hand today, or forgets', asks: q('over', 'who does all of that by him today') },
    { id: 'card', page: t.board === 'tickets' ? '/tickets' : '/opportunities', name: t.board === 'tickets' ? 'it stands on the list of what is broken' : 'it stands on his board', async do(c) {
      before('card'); const b = boardOf(m); if (t.board === 'tickets') await c.go('/tickets'); else { S().setBoard({ pipeline: b?.id, words: '', table: false } as never); await c.go('/opportunities'); }
      carded(m); const id = m.ticket ?? m.card ?? '', moves = !m.did.has('card.yes'), to = m.ticket ? 'In work' : yesAt(m)?.name ?? '', was = m.ticket ? 'Open' : stepAt(m, t.steps.new)?.name ?? ''; if (moves) after(1300, () => { goesTo(m, 'yes'); void lit_(c, id); }); else goesTo(m, 'yes');
      const w = tell(c, `the new card stands there, nobody typed it: "${say(m, t.card)}"${m.ticket || t.quick ? '' : `, ${usd(t.worth ?? sumOf(m))}`}, under "${was}"${was !== to && moves ? `, and because they said yes it moves to "${to}"` : ''}`); await comesUp(c, () => pageOf(id)); return BOOT_OK(id) ? w : ''; }, say: s_(2), asks: q('stands', 'how he knows today where each one of them stands'), can: () => `ask who of his people should get it${staff().length > 1 ? `, he has ${staff().slice(0, 3).map(firstOf).join(', ')} here` : ''}, the name comes back in who` },
    { id: 'has', page: { crew: '/field-services/schedule', calendar: '/calendars', tasks: '/productivity' }[t.has.on], name: 'somebody has it, with an hour', async do(c, p) {
      before('has'); const page = { crew: '/field-services/schedule', calendar: '/calendars', tasks: '/productivity' }[t.has.on]; await c.go(page); has(m, p.who); const id = m.visit ?? m.date ?? m.task ?? ''; /* on its own day, not only on today's page */ if (m.visit) S().setFocus('visit', m.visit); else if (m.date) lit({ visit: m.date });
      const w = tell(c, `${us()} ${us() === 'You' ? 'have' : 'has'} it${p.who ? ', the way he said' : ''}: "${say(m, t.has.title)}", ${hourAt(m)}`); await comesUp(c, () => pageOf(id)); return BOOT_OK(id) ? w : ''; }, say: s_(3), asks: q('people', 'how many people work for him, and how they hear today where to go'), can: () => 'ask what he would charge for it, his number comes back in amount and stands on the bill' },
    { id: 'bill', page: '/payments', name: 'the work is done, and the bill goes out', async do(c, p) { before('bill'); isDone(m); billed(m, p.amount); const w = tell(c, `${t.later ? `it is ${t.later} now, and ` : ''}the work is done: ${us()} pressed done${us() === 'You' || t.desk ? '' : ' on the phone'}, "${say(m, t.done)}". The bill went out by itself on WhatsApp${m.payer ? ` to ${t.payer}` : ''}: ${linesOf(m).map(([w, x, q = 1]) => `${q > 1 ? `${q} times ` : ''}${w} ${usd(x * q)}`).join(', ')}. Together ${usd(total(m))}${p.amount ? ', his own price' : ''}`); return m.bill && (await bill(c)) ? w : ''; }, async again(c) { return (await bill(c)) ? 'the bill stands there again' : ''; }, say: s_(4), asks: q('bills', 'when his bills go out today, and who writes them') },
    { id: 'paid', page: '/payments', name: 'the money is there', async do(c) { before('paid'); const w = tell(c, `${m.payer ? t.payer : m.first} paid ${usd(total(m))} on the phone, and the bill turned green. On the board it is finished, too`); if (!(await bill(c))) return ''; after(250, () => paid(m)); return w; }, async again(c) { return (await bill(c)) ? 'the paid bill stands there again' : ''; }, say: s_(5), asks: q('money', 'if he has to run after his money') },
    { id: 'end', page: 'stars' in t.end ? '/reputation?tab=reviews' : '/opportunities', name: 'stars' in t.end ? 'they write a good word about him' : 'and they come back', async do(c) { before('end'); const e = t.end, since = t.quick ? `it is ${t.later} now: ${us()} pressed done, "${say(m, t.done)}". ` : ''; if ('stars' in e) { await c.go('/reputation?tab=reviews'); ends(m); const w = tell(c, `${since}${m.first} got asked by itself, and gave five stars: "${e.stars}"`); await comesUp(c, () => pageOf(m.review)); return w; }
      S().setBoard({ pipeline: boardOf(m)?.id, words: '', table: false } as never); await c.go('/opportunities'); ends(m); const w = tell(c, `${up(e.again)}: "${say(m, t.card)}", ${usd(sumOf(m))}`); await comesUp(c, () => pageOf(m.next)); return w; }, say: s_(6) },
  ]; return t.quick ? all.filter((b) => b.id !== 'bill' && b.id !== 'paid') : all;
}
/** It's over, or he left: this customer is one like every other. */
export const letGo = (m: Made): void => { hangsUp(); given.delete(m.id); if (m.payer) given.delete(m.payer); };
export { up };
