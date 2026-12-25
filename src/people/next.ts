/**
 * A customer answered, or wrote by himself: what follows from it. A yes to what he was asked is done at once ("Thursday at 10 is
 * perfect" stands in the calendar), what he wants himself is offered, with the orders behind the yes ready. Out of his words and of what
 * really stands there. The voice says it and does it (src/assistant/calls.ts).
 */
import type { Contact, Message } from '@/types';
import { spoken } from '@/store/base';
import type { useStore } from '@/store/useStore';
import { noName } from '@/utils';
import { offered, question, sentences } from './asks';
import { either, timesIn } from './times';
import { wishOf } from './wish';

type Store = ReturnType<typeof useStore.getState>;
export interface Order { name: string; args: Record<string, unknown> }
export interface Next {
  /** What stands there already, by his own hand: paid, signed. */
  did?: string;
  /** Done right away: he was asked, and that's his yes. */
  now?: Order[];
  /** Or first this question, and these after a yes. */
  ask?: string; yes?: Order[];
}
const DAYMS = 864e5, YES = /\b(yes|yep|yeah|sure|perfect|works?|good|great|fine|ok|okay|see you|suits?|gladly|of course|confirmed?)\b/i, NO = /\b(no|not|can'?t|cannot|won'?t|doesn'?t|don'?t|isn'?t)\b/i, MOVES = /\b(mov(e|ed|ing)|instead|chang(e|ed|ing)|re-?schedul\w+|earlier|later|push|switch|(an)?other (day|time|hour)|new (day|time))\b/i;
const midnight = () => new Date().setHours(0, 0, 0, 0), dayIn = (t: number) => Math.round((new Date(t).setHours(0, 0, 0, 0) - midnight()) / DAYMS), at = (day: number, min: number) => { const d = new Date(midnight() + day * DAYMS + 72e5); d.setHours(0, min, 0, 0); return +d; };

/** Made in the last hour: when they talk about "it", it's that one. */
const fresh = (id: string) => { const t = Number(id.match(/_new_(\d{13})/)?.[1] ?? 0); return t > Date.now() - 36e5 ? t : 0; };
/** What he has with us that's still to come: a visit on the schedule or an hour in the calendar, the next one first. */
export function coming(p: Contact, s: Store): { id: string; t: number; long: number; kind: 'job' | 'calendar'; title: string } | undefined {
  const mine = new Set(s.jobs.filter((j) => j.contactId === p.id && !j.cancelled).map((j) => j.id)), ahead = (x: string) => +new Date(x) > Date.now() - 36e5;
  return [...s.visits.filter((v) => mine.has(v.jobId) && v.status !== 'completed' && ahead(v.start)).map((v) => ({ id: v.id, t: +new Date(v.start), long: +new Date(v.end) - +new Date(v.start), kind: 'job' as const, title: v.title })), ...s.appointments.filter((a) => a.contactId === p.id && a.status !== 'cancelled' && ahead(a.startTime)).map((a) => ({ id: a.id, t: +new Date(a.startTime), long: +new Date(a.endTime) - +new Date(a.startTime), kind: 'calendar' as const, title: a.title }))].sort((a, b) => fresh(b.id) - fresh(a.id) || a.t - b.t)[0];
}
/** The hour he means: his own words, and what they leave open out of what he was offered. */
function hourOf(his: string, offers: string[]): { t?: number; day?: number } {
  const w = wishOf(his), l = offers.map((x) => { const o = wishOf(x), day = o?.days?.[0], first = offers.map((y) => wishOf(y)?.days?.[0]).find((d) => d !== undefined); return { day: day ?? first ?? 0, min: o?.at }; }).filter((x) => x.min !== undefined) as { day: number; min: number }[];
  const day = w?.days?.length === 1 ? w.days[0] : undefined, min = w?.at;
  if (day !== undefined && min !== undefined) return { t: at(day, min) };
  if (min !== undefined) { const o = l.find((x) => x.min % 720 === min % 720) ?? l[0]; return o ? { t: at(o.day, l.some((x) => x.min === o.min) && o.min % 720 === min % 720 ? o.min : min) } : {}; }
  if (day !== undefined) { const o = l.filter((x) => x.day === day); return o.length === 1 ? { t: at(day, o[0].min) } : { day }; }
  if (/\b(first|earlier) one\b/i.test(his) && l.length > 1) return { t: at(l[0].day, l[0].min) }; if (/\b(second|last|later|other) one\b/i.test(his) && l.length > 1) return { t: at(l[l.length - 1].day, l[l.length - 1].min) };
  return l.length === 1 && YES.test(his) && !NO.test(his) ? { t: at(l[0].day, l[0].min) } : {};
}
/** The hours that stand in what he was asked, the ones he can take. */
function offersIn(asked: string) {
  const l = sentences(asked), q = question(l), named = q ? timesIn(q.text).filter((x) => /\d/.test(x)) : [], got = offered(l, q).filter((x) => /\d/.test(x)), offers = got.length ? (MOVES.test(asked) && got.length === 2 && !/\bor\b/i.test(q?.text ?? '') ? got.slice(1) : got) : named.slice(-1); return { offers, q };
}
/** Two people on the phone agree on an hour: the last one that got a yes, or that he asked for and was told yes to. */
export function agreed(lines: { who: 'us' | 'caller'; text: string }[]): number | undefined {
  let t: number | undefined;
  lines.forEach((x, i) => {
    const before = lines.slice(0, i).reverse().find((y) => y.who !== x.who)?.text ?? ''; if (!before) return; const { offers } = offersIn(before);
    if (offers.length) { const h = hourOf(x.text, offers); if (h.t && h.t > Date.now()) { t = h.t; return; } if (t && offers.length === 1 && NO.test(x.text) && !YES.test(x.text)) t = undefined; return; }
    const w = wishOf(before); if (w?.days?.length === 1 && w.at !== undefined && YES.test(x.text) && !NO.test(x.text) && !timesIn(x.text).some((y) => /\d/.test(y) && wishOf(y)?.at !== w.at)) { const y = at(w.days[0], w.at); if (y > Date.now()) t = y; }
  }); return t;
}
const two = (s: Store, day?: number, after = -1): string[] => { const all = s.freeTimes(undefined, 60, 45, 8).filter((t) => t > Date.now() + 36e5 && dayIn(t) > after && (day === undefined || dayIn(t) === day)), a = all[0], b = all.find((t) => (day === undefined ? dayIn(t) !== dayIn(a) : t - a >= 72e5)) ?? all[1]; return [a, b].filter(Boolean).map((t) => spoken(t)); };

/** What he asks the price of, out of the price list: the words they share, the longer ones count. */
const EMPTY = /^(much|price|cost|costs|what|does|your|have|with|from|this|that|would|could|please|need|want|quote|estimate|charge|there|about|know|tell|hello|call|visit|service|first|time|new|small|big)$/;
function onList(his: string, s: Store) {
  const root = (x: string) => x.toLowerCase().replace(/(ies|es|s|ing|ed)$/, '').slice(0, 7), words = (his.match(/[a-z]{3,}/gi) ?? []).filter((x) => !EMPTY.test(x.toLowerCase())).map(root), score = (n: string) => (n.match(/[a-z]{3,}/gi) ?? []).map(root).filter((x) => words.includes(x)).reduce((k, x) => k + x.length, 0);
  const l = s.products.map((x) => ({ x, n: score(x.name) })).filter((x) => x.n > 2 && x.x.price > 0).sort((a, b) => b.n - a.n || a.x.name.length - b.x.name.length); return l[0]?.x;
}

export function nextOf(p: Contact, m: Message, s: Store): Next | undefined {
  const who = `${p.firstName} ${p.lastName}`.trim(), he = noName(p) ? 'them' : p.firstName || who, his = m.body.trim(), low = his.toLowerCase();
  const talk = s.messages.filter((x) => x.conversationId === m.conversationId && !x.event && !x.draft && x.channel !== 'call'), i = talk.findIndex((x) => x.id === m.id), ours = [...talk.slice(0, i < 0 ? undefined : i)].reverse().find((x) => x.direction === 'outbound'), asked = ours && +new Date(m.createdAt) - +new Date(ours.createdAt) < 36e5 ? ours.body : '', from = Math.max(+new Date(m.createdAt) - 6000, ours ? +new Date(ours.createdAt) - 50 : 0), since = (x?: string) => !!x && +new Date(x) >= from;
  const field = s.jobs.length > 3 && s.visits.length > 3, has = coming(p, s), offer = (words: string[]) => `Hi ${p.firstName || 'there'}, I have ${either(words)}. Which is better?`;

  // "Can we do Sunday at 2 instead?" is no answer to anything, that's his own wish
  const wants = sentences(his).some((x) => /\?/.test(x) && (timesIn(x).length > 0 || MOVES.test(x)));
  // what he did with his own hand
  if (!wants) {
    const paid = s.invoices.find((v) => v.contactId === p.id && v.status === 'paid' && since(v.paidAt)); if (paid) return { did: `The bill is paid, $${Math.round(paid.total).toLocaleString('en-US')}`, ...(s.reviews.some((r) => r.contactId === p.id) ? {} : { ask: `Should I thank ${he} and ask for a review?`, yes: [{ name: 'review.ask', args: { who } }] }) };
    const price = s.estimates.find((e) => e.contactId === p.id && since(e.acceptedAt)); if (price) return { did: `The price is accepted, $${Math.round(price.total).toLocaleString('en-US')}`, ...(field ? { ask: 'Should I put the job on the schedule?', yes: [...(s.jobs.some((j) => j.contactId === p.id && !j.closed && !j.cancelled && !s.visits.some((v) => v.jobId === j.id)) ? [] : [{ name: 'job.make', args: { who, what: price.lineItems[0]?.name ?? price.name, price: String(price.total) } }]), { name: 'job.plan', args: { who } }] } : { ask: 'Should I make the bill out of it?', yes: [{ name: 'estimate.invoice', args: { who } }] }) };
    const [free] = two(s), signed = s.papers.find((d) => d.contactId === p.id && since(d.signedAt)); if (signed) return { did: `"${signed.title}" is signed`, ...(has || !free ? {} : { ask: `Should I put ${he} in for ${free}?`, yes: [{ name: field ? 'job.make' : 'calendar.book', args: { who, when: free } }] }) };
    if (s.reviews.some((r) => r.contactId === p.id && since(r.createdAt))) return { did: 'The review stands there', ask: 'Should I say thank you under it?', yes: [{ name: 'review.answer', args: { which: who, words: `Thank you so much, ${p.firstName}! It was a pleasure.` } }] };
  }

  // he was asked for an hour
  const { offers, q } = offersIn(asked), when = asked && !wants && (offers.length || /\bwhen\b/i.test(q?.text ?? '')) ? hourOf(his, offers) : {};
  const put = (t: number, moves: boolean): Order => { const x = spoken(t), hours = moves || (has && MOVES.test(asked)); if (hours && has) return { name: has.kind === 'job' ? 'job.move' : 'calendar.move', args: { who, when: x, ...(has.kind === 'job' ? { tell: 'no' } : {}) } }; const job = s.jobs.find((j) => j.contactId === p.id && !j.closed && !j.cancelled && !j.siteOf && !s.visits.some((v) => v.jobId === j.id)); if (job) return { name: 'job.plan', args: { who, when: x, tell: 'no' } }; const what = /\b(talk|speak|call|phone)\b/i.test(asked) ? 'A call' : undefined; return { name: 'calendar.book', args: { who, when: x, ...(what ? { what } : {}) } }; };
  if (when.t && when.t > Date.now()) { if (has && Math.abs(has.t - when.t) < 6e4) return { did: `${spoken(has.t)} stands there already` }; return { now: [put(when.t, false)] }; }
  if (when.day !== undefined && when.day >= 0) { const l2 = two(s, when.day); if (l2.length) return { ask: `Should I offer ${he} ${either(l2)}?`, yes: [{ name: 'message.send', args: { who, words: offer(l2) } }] }; }
  if (offers.length && NO.test(low) && !YES.test(low.replace(/\bnot? \w+/g, ''))) { const l2 = two(s).filter((x) => !offers.includes(x)); if (l2.length) return { ask: `Should I offer ${he} ${either(l2)}?`, yes: [{ name: 'message.send', args: { who, words: offer(l2) } }] }; }

  const upset = /\b(nobody|no one) (came|come|called|calls|answers?|showed)|\bstill (waiting|not|no|leaking|broken|doesn'?t|isn'?t)|\b(angry|terrible|awful|unacceptable|refund|complain\w*|disappointed|ruined|(third|second|fourth) time|i('ve| have) been waiting|waiting since|not happy|damaged|broke (again|my)|never (said|asked|ordered|got|agreed|received)|not what (i|we)|(wrong|too high) (bill|amount|price)|overcharged|charged (me )?(twice|too much))\b/i.test(low);
  // he was asked for something that belongs on his card
  if (/\be-?mail\b/i.test(asked)) { const x = his.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0]?.replace(/\.$/, '').toLowerCase(); if (x) return x === (p.email ?? '').toLowerCase() ? { did: 'It stands on the card already' } : { now: [{ name: 'contact.change', args: { who, email: x } }] }; }
  if (/\b(number|phone|cell)\b/i.test(asked)) { const x = his.match(/\(?\d{3}\)?[ -.]?\d{3}[ -.]?\d{4}/)?.[0]; if (x) return x.replace(/\D/g, '') === (p.phone ?? '').replace(/\D/g, '').slice(-10) ? { did: 'It stands on the card already' } : { now: [{ name: 'contact.change', args: { who, phone: x } }] }; }
  if (/\b(address|where do you live|which street|where is it)\b/i.test(asked) && !/e-?mail/i.test(asked)) { const x = his.match(/\b(\d{1,5} [A-Z][\w'-]*(?: [A-Z][\w'-]*)*)(?:,? ?([A-Z][a-z]+(?: [A-Z][a-z]+)*))?/); if (x) return (p.street ?? '').toLowerCase().startsWith(x[1].toLowerCase()) ? { did: 'It stands on the card already' } : { now: [{ name: 'record.change', args: { what: 'customer', who, field: 'street', to: x[1] } }, ...(x[2] ? [{ name: 'contact.change', args: { who, city: x[2] } }] : [])] }; }
  if (asked && ours && !ours.auto && !upset && !MOVES.test(low) && !/\?/.test(his) && his.split(/\s+/).length < 9 && !/\b(call me|cancel|refund|wrong|bill|invoice)\b/i.test(low)) return undefined;      // a short answer to his own question: he hears it, nothing follows from it

  // what he wants himself
  if (upset) return { ask: 'Should I write that down as urgent, and tell them you call in a few minutes?', yes: [{ name: 'ticket.add', args: { about: his.slice(0, 90), who, urgent: 'yes' } }, { name: 'message.send', args: { who, words: `Hi ${p.firstName || 'there'}, I'm very sorry. I'm looking into it right now, and I call you in a few minutes.` } }] };
  if (/\b(call me|give me a (call|ring)|(speak|talk) (to|with) (somebody|someone|a person|you)|can (we|you) (talk|speak|call)|when can i call)\b/i.test(low)) return { ask: `Should I call ${he} right now?`, yes: [{ name: 'phone.call', args: { who } }] };
  if (/\b(cancel|can'?t make it|cannot make it|not coming|won'?t (be able|make it)|something came up)\b/i.test(low) && has) { const l2 = two(s, undefined, dayIn(has.t)); return has.kind === 'job' && l2.length ? { ask: `That's ${spoken(has.t)}. Should I offer ${he} ${either(l2)}?`, yes: [{ name: 'message.send', args: { who, words: `Hi ${p.firstName || 'there'}, no problem. I have ${either(l2)}. Which is better?` } }] } : { ask: `Should I take ${spoken(has.t)} off, and ask ${he} for another day?`, yes: [{ name: 'calendar.cancel', args: { who } }, { name: 'message.send', args: { who, words: `Hi ${p.firstName || 'there'}, no problem, it's off.${l2.length ? ` I have ${either(l2)}. Is ${l2.length > 1 ? 'one of them' : 'that'} good?` : ''}` } }] }; }
  const w = wishOf(his), t = w?.days?.length === 1 && w.at !== undefined ? at(w.days[0], w.at) : undefined, comes = /\b(come|visit|see (me|us|it)|appointment|available|time|free|open|meet|slot|in for)\b/i.test(low) || MOVES.test(low);
  if (/\b(send|get|resend)\b.{0,24}\b(bill|invoice|link)\b|\bhow (can|do) i pay\b|\bwant to pay\b|\bpay (it|you|the)\b/i.test(low) && s.invoices.some((v) => v.contactId === p.id && v.status !== 'paid')) return { ask: 'Should I send the bill, with the button to pay?', yes: [{ name: 'invoice.send', args: { who, how: m.channel === 'whatsapp' ? 'whatsapp' : m.channel === 'email' ? 'email' : 'text' } }] };
  if (/\bwhere (is|are)\b.{0,20}\b(he|she|you|they|worker|guy|driver|technician|plumber|man)\b|\bon (his|the|your) way\b|\bwhat time (is|are|will)\b|\bwhen (is|are|will)\b.{0,24}\b(com|here|arriv|be there)/i.test(low) && has) return { ask: `Should I tell ${he} it's ${spoken(has.t)}?`, yes: [{ name: 'message.send', args: { who, words: `Hi ${p.firstName || 'there'}, you're down for ${spoken(has.t)}. You get a text when somebody is on the way.` } }] };
  if (comes && t && t > Date.now()) return { ask: has && (MOVES.test(low) || !/\b(also|too|another)\b/.test(low)) ? `Should I move ${he} to ${spoken(t)}?` : `Should I put ${he} in for ${spoken(t)}?`, yes: [put(t, !!has)] };
  if (/\b(how much|price|cost|quote|estimate|what do you charge)\b/i.test(low)) { const x = onList(his, s); if (x) return { ask: `That's ${x.price % 1 ? `$${x.price.toFixed(2)}` : `$${x.price.toLocaleString('en-US')}`} on your list. Should I send ${he} an estimate?`, yes: [{ name: 'estimate.make', args: { who, what: x.name } }, { name: 'estimate.send', args: { who } }] }; return { ask: `Should I ask ${he} what it's for, so the price is right?`, yes: [{ name: 'message.send', args: { who, words: `Hi ${p.firstName || 'there'}, gladly. What exactly is it for? Then you get a price today.` } }] }; }
  if (comes || (w?.days?.length && /\?/.test(his))) { const l2 = w?.days?.length === 1 ? two(s, w.days[0]) : two(s), l3 = l2.length ? l2 : two(s); if (l3.length) return { ask: `Should I offer ${he} ${either(l3)}?`, yes: [{ name: 'message.send', args: { who, words: offer(l3) } }] }; }
  return undefined;
}

/** The hour he said yes to is gone, and the calendar names two others: whether they go to him. */
export function otherwise(p: Contact, say: string): Next | undefined {
  const x = say.match(/^(.*?) (?:is|was) (?:already )?taken\b.*?\. (.+?)\?$/), hours = x?.[2].replace(/,? or /, ' or '); if (!hours || !/\d/.test(hours)) return undefined; const he = noName(p) ? 'them' : p.firstName;
  return { ask: `${x![1]} is taken. Should I offer ${he} ${hours}?`, yes: [{ name: 'message.send', args: { who: `${p.firstName} ${p.lastName}`.trim(), words: `Hi ${p.firstName || 'there'}, I'm sorry, ${x![1].charAt(0).toLowerCase() === 't' ? x![1].toLowerCase().replace(/ (am|pm)$/, (y) => y.toUpperCase()) : x![1]} was just taken. I have ${hours}. Which is better?` } }] };
}

export const movesIn = (words: string): boolean => MOVES.test(words);
