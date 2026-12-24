/**
 * What a caller already has with us: an order, a house, a policy, an apartment, a visit, a bill. Whoever
 * calls about that never gets an appointment pushed on him: what he wants is written on it, and the yes
 * is for the office.
 */
import type { Call, ID, OwnList } from '@/types';
import { useStore } from '@/store/useStore';
import { spoken } from '@/store/base';
import { low } from './who';

export type Ask = NonNullable<Call['ask']>;
const S = () => useStore.getState(), NUM: Record<string, number> = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20 };
export const num = (w?: string) => (w ? NUM[w.toLowerCase()] ?? (/^\d{1,3}$/.test(w) ? Number(w) : undefined) : undefined);
export const inWords = (n: number) => Object.keys(NUM).find((k) => k !== 'a' && NUM[k] === n) ?? String(n);
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const dateOf = (v: unknown) => { const m = String(v ?? '').match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : undefined; };
const inDays = (v: unknown) => { const d = dateOf(v); return d ? Math.round((+d - new Date().setHours(0, 0, 0, 0)) / 864e5) : NaN; };
export const dayName = (v: unknown) => { const n = inDays(v), d = dateOf(v); return !d ? '' : n === 0 ? 'today' : n === 1 ? 'tomorrow' : n > 1 && n < 7 ? cap(DAYS[d.getDay()]) : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); };
/** The day somebody names, as 0 = today. */
export const saidDay = (w: string): number | undefined => { const t = w.toLowerCase(); if (/\b(today|tonight)\b/.test(t)) return 0; if (/\btomorrow\b/.test(t)) return 1; const i = DAYS.findIndex((d) => new RegExp(`\\b${d}\\b`).test(t)); return i < 0 ? undefined : ((i - new Date().getDay() + 7) % 7) || 7; };

interface Row { list: OwnList; id: ID; get: (name: string | RegExp) => string; /** "order for Monday" */ name: string; days: number }
const OVER = /^(done|paid|sent|passed|passed and paid|signed|billed|cancelled|stopped|in|he said no|not covered|no|came|didn't come)$/i;
/** His lines in the lists, the ones that still run. */
export function rowsOfHis(contactId: ID): Row[] {
  const c = S().contacts.find((x) => x.id === contactId); if (!c) return [];
  return S().lists.flatMap((list) => { const who = list.fields.filter((f) => f.type === 'customer' && !/^(from|adjuster|who does it|driver|insured by)$/i.test(f.name)); return who.length && !/^(payment|step|delivery|part|month|timesheet|rate|receipt|card|driver|tool|not back there|insurance paper|call|small thing)$/i.test(list.one) ? list.rows.filter((r) => who.some((f) => r.values[f.id] === contactId)).flatMap((r) => {
    const get = (n: string | RegExp) => { const f = list.fields.find((x) => (typeof n === 'string' ? x.name === n : n.test(x.name))); return f ? String(r.values[f.id] ?? '') : ''; }, at = get(/^stands at$/i), day = get(/^(day|works on|goes in|comes|needed by|off on)$/i), days = inDays(day); if (OVER.test(at) || days < -1) return [];
    const job = get(/^job$/i), thing = job.includes(',') ? job.split(', ').slice(1).join(', ') : job; const one = low(list.one);
    const name = one === 'order' ? `order for ${dayName(day)}` : one === 'policy' ? `${low(get('Line') || 'insurance')} policy` : one === 'apartment' ? 'apartment' : one === 'house' ? thing || 'house' : one === 'unit' ? low(get('Unit')) : /^(job|stop)$/.test(one) ? low(get(/^what$/i) || thing || 'job') : one;
    return [{ list, id: r.id, get, name, days }]; }) : []; });
}
const CHANGES = /\b(change[ds]?|instead|move|add|another|extra|also|different|later|earlier|sooner|cancel|stop|wrong|missing|fewer|less|more|not (yet|here|done)|finish(ed)?|status|how far|where (is|are)|when (is|are|will|do|does|can)|still|didn'?t|hasn'?t|haven'?t|again|question about|about (my|our|the)|calling about|because of|it'?s about|why|went up)\b/i;
/** Words that only somebody says who has something with us already. */
export const HAS = /\binstead\b|\b(more|fewer|less|extra|another) (people|workers|guys|for (sun|mon|tues|wednes|thurs|fri|tom|tod))|\b(one|two|three|four|five|six|\d+) (more|fewer|less|extra)\b|\bwhen (are|is|will|does)\b|\b(my|the|our) (order|job|appointment|visit|bill|invoice|policy|lease|rent|change|estimate|work|permit|inspection|deposit)\b|\bstill (not|waiting|no)\b|\bnot (here|done|finished) yet\b|\bwent up\b|\bmove it\b|\bchange (the|my|it|our)\b/i;
const FRESH = /\b(new (one|job|order|project)|something (new|else)|another (house|job|project|apartment|place)|first time|for my (brother|sister|mother|neighbor|friend))\b/i;
export interface Mine { line: string; title: string; did: string; ask?: Ask; /** He wants another time for a visit he has: then two are offered. */ move?: ID; /** Only an answer, nothing to write down. */ told?: boolean }

/** He calls about something he has with us: what we say, and what gets written on it. undefined = it's something new. */
export function aboutHis(contactId: ID, words: string): Mine | undefined {
  const t = words.toLowerCase(), s = S(), c = s.contacts.find((x) => x.id === contactId), l = rowsOfHis(contactId), day = saidDay(words), first = c?.firstName || 'He'; if (!c || FRESH.test(t)) return undefined;
  const boss = s.account.owner.split(' ')[0], today = 'The office answers you today', end = 'Anything else?';
  // how many people: "two more for Monday, seven instead of five"
  const orders = l.filter((r) => r.get('Asks for')).sort((a, b) => a.days - b.days);
  if (orders.length) {
    const r = orders.find((x) => day !== undefined && x.days === day) ?? (day === undefined ? orders[0] : undefined), has = Number(r?.get('Asks for')), W = '(\\w+)', more = num(t.match(new RegExp(`\\b${W} (?:more|extra|additional|other)\\b`))?.[1]) ?? num(t.match(new RegExp(`\\banother ${W}\\b`))?.[1]) ?? (/\b(one|a) more\b|\banother (one|man|guy|worker|person)\b/.test(t) ? 1 : undefined), less = num(t.match(new RegExp(`\\b${W} (?:less|fewer)\\b`))?.[1]), total = num(t.match(new RegExp(`\\b${W}(?: people| workers| guys| men)?,? (?:instead|in all|in total|altogether|not (?:${Object.keys(NUM).join('|')}|\\d+))\\b`))?.[1]) ?? num(t.match(new RegExp(`\\b(?:make it|change (?:it )?to|to be) ${W}\\b`))?.[1]);
    const to = total ?? (more ? has + more : less ? Math.max(0, has - less) : undefined);
    if (r && to !== undefined && to !== has) { const n = Math.abs(to - has), f = r.list.fields.find((x) => x.name === 'Asks for')!; return { line: `${cap(inWords(n))} ${to > has ? 'more' : 'fewer'} for ${dayName(r.get('Day'))}, ${inWords(to)} in all. I'm writing it down, and the office says yes today. ${end}`, title: `${inWords(to)} people for ${dayName(r.get('Day'))}, not ${inWords(has)}`, did: `Written on the ${r.name}`, ask: { words: `${first} asks for ${to}`, under: `${n} ${to > has ? 'more' : 'fewer'} for ${dayName(r.get('Day'))}. Now it's ${has}`, list: r.list.id, row: r.id, field: f.id, was: has, to, thanks: `Hi ${first}, yes: ${inWords(to)} for ${dayName(r.get('Day'))}. You get the names as soon as they're set.` } }; }
  }
  // his bill
  const bill = s.invoices.find((v) => v.contactId === contactId && (v.status === 'sent' || v.status === 'overdue'));
  if (/\b(bill|invoice|charged?|receipt|refund|overcharged|payment)\b/.test(t)) { if (/how much|what do i owe|still owe|is (it|my bill) open/.test(t)) return bill ? { line: `There's $${bill.total.toLocaleString('en-US')} open, for ${low(bill.name ?? 'the last work')}. Should I text you the link?`, title: 'What is open', did: 'Said what is open', told: true } : { line: `Nothing is open, you're all paid up. ${end}`, title: 'What is open', did: 'Said that nothing is open', told: true };
    return { line: `${bill ? `I see it, $${bill.total.toLocaleString('en-US')} for ${low(bill.name ?? 'the last work')}. ` : ''}I'm writing your question on it, and the office looks at it today. ${end}`, title: 'A question about the bill', did: 'Written on the bill', ask: { words: `${first} asks about the bill`, under: words.trim(), thanks: `Hi ${first}, we looked at your bill together. ${boss} calls you in a minute.` } }; }
  // the visit he has
  const visit = s.appointments.filter((a) => a.contactId === contactId && a.status === 'confirmed' && !a.blocked && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0];
  const at = visit ? spoken(visit.startTime ?? '') : ''; if (visit && /\b(when|what time)\b.*\b(come|coming|appointment|visit|you here|is it|am i)\b|\bmy (appointment|visit)\b|\b(move|change|push|reschedule|cancel|can'?t make|can'?t come)\b/.test(t)) {
    if (/\bcancel\b/.test(t)) return { line: `No problem. I'm writing it down, and the office takes ${at} off. ${end}`, title: 'Cancel the visit', did: 'Written on the visit', ask: { words: `${first} wants to cancel ${at}`, under: visit.title, cancel: visit.id, thanks: `Hi ${first}, ${at} is off. Whenever you want a new time, just write.` } };
    if (/\b(move|change|push|reschedule|can'?t make|can'?t come|another (day|time)|earlier|later)\b/.test(t)) return { line: '', title: 'Another time for the visit', did: '', move: visit.id };
    return { line: `You're in for ${at}: ${low(visit.title)}. Does that still work?`, title: 'When the visit is', did: 'Said when the visit is', told: true };
  }
  // no visit there, but something of his is on the way
  if (/when.*\b(come|coming|here|arriv)/.test(t)) {
    const part = s.lists.filter((x) => /^(part|delivery)$/i.test(x.one)).flatMap((x) => x.rows.filter((r) => x.fields.some((f) => f.type === 'customer' && !/^from$/i.test(f.name) && r.values[f.id] === contactId)).map((r) => ({ what: String(r.values[x.fields[0].id]), day: x.fields.find((f) => /^comes$/i.test(f.name)), r }))).find((x) => x.day && inDays(x.r.values[x.day.id]) >= 0);
    if (part) return { line: `The ${low(part.what.split(',')[0])} comes ${dayName(part.r.values[part.day!.id])}. As soon as it's here you get a text with the hour. ${end}`, title: 'When we come', did: 'Said when the part comes', told: true };
    if (!l.some((r) => /^(house|order|job)$/i.test(r.list.one))) return { line: '', title: 'When we come', did: '', move: '' };
  }
  if (!CHANGES.test(t) || !l.length) return undefined;
  // the line it's about: words of his that stand in it, the day he says, then the one that comes next
  const of = (r: Row) => `${r.name} ${r.list.one} ${r.list.fields.map((f) => String(r.get(f.name))).join(' ')}`.toLowerCase(), said = t.match(/[a-z]{4,}/g) ?? [], best = l.map((r) => ({ r, n: said.filter((w) => of(r).includes(w)).length * 2 + (day !== undefined && r.days === day ? 3 : 0) + (/^(order|house|job|stop|policy|apartment)$/i.test(r.list.one) ? 3 : /^unit$/i.test(r.list.one) ? 1 : 0) })).sort((a, b) => b.n - a.n)[0]?.r; if (!best) return undefined;
  const done = best.get(/^we said$/i), when = /when.*(done|finish|ready)|how (far|long)|status/.test(t);
  if (when && done) return { line: `The paper says ${dayName(done)}. I'm asking ${best.get(/^who (runs|goes)/i) || boss} if that holds, and you hear today. ${end}`, title: `When the ${best.name} is done`, did: `Written on the ${best.name}`, ask: { words: `${first} asks when it's done`, under: `The paper says ${dayName(done)}`, list: best.list.id, row: best.id, thanks: `Hi ${first}, it stays with ${dayName(done)}. If anything moves, you hear it from us first.` } };
  // a change on a house costs something: it goes to the changes, with no price yet
  const changes = s.lists.find((x) => /^change$/i.test(x.one) && x.fields.some((f) => f.name === 'Price'));
  if (changes && best.list.one === 'House' && !when && !/\b(mess|late|dirty|wrong|broke|missing|where|when)\b/.test(t)) return { line: `We can look at that. You get it on paper with the price, and we start when you say yes. ${end}`, title: `A change on the ${best.name}`, did: `Written on the ${best.name}, no price yet`, ask: { words: `${first} wants a change`, under: words.trim(), list: changes.id, add: { Job: best.get('Job'), Customer: contactId, What: gistOf(words), Price: 0, Asked: 'today', 'Stands at': 'No price yet' }, thanks: `Hi ${first}, we're looking at it. You get the price on paper.` } };
  return { line: `I'm writing that on your ${best.name}. ${today}. ${end}`, title: `About the ${best.name}`, did: `Written on the ${best.name}`, ask: { words: `${first}, about the ${best.name}`, under: words.trim(), list: best.list.id, row: best.id, thanks: `Hi ${first}, about your ${best.name}: we're on it, and you hear from us today.` } };
}
/** "Hi, I want to change the sink to a bigger one." > "Change the sink to a bigger one" */
export const gistOf = (w: string) => { const x = w.trim().replace(/^(hi|hello|hey|good (morning|day|afternoon))\b[^a-z]*/i, '').replace(/^(so |well |um |ok |listen,? )*(i|we)('d| would)? ?(want|need|like|have)( to| you to)?( have)? /i, '').split(/(?<=[.!?])\s+/)[0].replace(/[.!?]+$/, ''); return x ? cap(x.length > 64 ? `${x.slice(0, 60).replace(/\s\S*$/, '')}...` : x) : 'A question'; };

// ── the yes ───────────────────────────────────────────────────────────────
export const asksOpen = (rows?: ID[]) => S().calls.filter((c) => c.ask && !c.ask.done && (!rows || (c.ask.row && rows.includes(c.ask.row))));
/** Yes: it stands there the way he asked, and he hears it. */
export function sayYes(callId: ID): string | undefined {
  const c = S().calls.find((x) => x.id === callId), a = c?.ask; if (!c || !a || a.done) return undefined; const l = S().lists.find((x) => x.id === a.list);
  if (l && a.row && a.field && a.to !== undefined) S().updateRow(l.id, a.row, { [a.field]: a.to }); if (l && a.add) S().addRow(l.id, Object.fromEntries(l.fields.map((f) => { const v = a.add![f.name]; return [f.id, v === 'today' ? new Date().toISOString() : v ?? '']; }))); if (a.cancel) S().updateAppointment(a.cancel, { status: 'cancelled' });
  S().updateCall(callId, { ask: { ...a, done: 'yes' } }); S().write(c.contactId, a.thanks, { channel: 'sms' }); return a.thanks;
}
export function sayNo(callId: ID) { const c = S().calls.find((x) => x.id === callId), first = S().contacts.find((x) => x.id === c?.contactId)?.firstName; if (!c?.ask || c.ask.done) return; S().updateCall(callId, { ask: { ...c.ask, done: 'no' } }); S().write(c.contactId, `Hi ${first}, that doesn't work this time, I'm sorry. ${S().account.owner.split(' ')[0]} calls you about it today.`, { channel: 'sms' }); }
