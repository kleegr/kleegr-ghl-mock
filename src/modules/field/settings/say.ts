/** One setting changed by his words: "only requests, nothing booked at once", "a deposit of 50%", "call it Planned, not Not started". */
import type { StoreState } from '@/store/useStore';
import { num } from '@/assistant/num';
import { readDay } from '@/assistant/time';
import { dayKey } from '@/data/hours';
import { Problem } from '@/assistant/types';
import { labelsOf, rulesOf, windowWords, type FieldRules } from '@/store/fieldRules';
import { many, span } from '../words';
import { CUSTOMER, noteNow, OFFICE, switchNote } from './notes';

type R = FieldRules;
const say = (k: string) => new Date(`${k}T12:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
const no = (w: string) => /\b(off|no|not|don'?t|never|stop|without|false|out|hide|none)\b/.test(w), day = 1440;
/** "an hour and a half", "2 hours", "half an hour", "a day", "45". In minutes. */
export function minutesSaid(w: string): number | undefined {
  const t = w.toLowerCase(); if (/half an? hour/.test(t) && !/and a half/.test(t)) return 30; if (/quarter of an hour/.test(t)) return 15; if (/right away|same day|at once/.test(t)) return 20;
  const n = /\ban? (hour|day|week)\b/.test(t) && !/\d/.test(t) ? 1 : num(t), of = /week/.test(t) ? 7 * day : /day/.test(t) ? day : /hour|\bh\b/.test(t) ? 60 : 1; return n === undefined ? undefined : Math.round(n * of) + (/and a half/.test(t) ? of / 2 : 0);
}
interface Rule { tab: string; says: RegExp; /** What changes. Undefined = the value is missing: `asks` is said. */ make: (w: string, r: R) => Partial<R> | undefined; asks?: string; now: (r: R) => string }
const onOff = (key: 'travel' | 'clock' | 'mustFirst' | 'billDone' | 'google' | 'askWhenFull') => (w: string): Partial<R> => ({ [key]: !no(w) });
const RULES: Rule[] = [
  { tab: 'google', says: /google/, make: onOff('google'), now: (r) => `"Book online" ${r.google ? 'stands' : "doesn't stand"} on the Google listing` },
  { tab: 'payments', says: /deposit|\bpay|card on file|\bcharge/, make: (w, r) => { const n = num(w.replace(/%| percent/g, '')); return /card.*(file|kept|keep)|on file/.test(w) ? { pay: { ...r.pay, how: 'file' } } : /person|cash|after|when (it'?s|the work is) done|no deposit|without a deposit|not online/.test(w) ? { pay: { ...r.pay, how: 'person' } } : /deposit|percent|%/.test(w) ? { pay: { how: 'online', part: 'deposit', percent: Math.max(1, Math.min(100, n ?? r.pay.percent)) } } : /online|full|everything|all of it|ahead|before/.test(w) ? { pay: { ...r.pay, how: 'online', part: 'full' } } : undefined; }, asks: 'Online with a deposit, the full price online, in person, or only a card on file?', now: (r) => (r.pay.how === 'person' ? 'customers pay in person' : r.pay.how === 'file' ? 'a card is kept, nothing is charged' : r.pay.part === 'deposit' ? `customers pay a deposit of ${r.pay.percent}% online` : 'customers pay the full price online') },
  { tab: 'rules', says: /no times? (is |are )?(open|free|left)|when (it'?s|we'?re|everything is) full|nothing (is )?(free|open)/, make: onOff('askWhenFull'), now: (r) => (r.askWhenFull ? 'when no time is open, customers can send a request' : 'when no time is open, customers are told to call') },
  { tab: 'general', says: /invoice|\bbill\b/, make: onOff('billDone'), now: (r) => (r.billDone ? 'after the last visit the invoice is made by itself, as a draft' : 'you make the invoice yourself when the work is done') },
  { tab: 'preferences', says: /\bdriv(e|ing)\b|\broad\b/, make: onOff('travel'), now: (r) => (r.travel ? 'the drive between two visits is kept free' : "the drive between two visits isn't counted") },
  { tab: 'preferences', says: /clock|time track|timer/, make: onOff('clock'), now: (r) => (r.clock ? 'the clock starts when somebody checks in' : 'your staff starts the clock by hand') },
  { tab: 'general', says: /required|\bmust\b|checklist/, make: onOff('mustFirst'), now: (r) => (r.mustFirst ? '"Done" only works when the required items are done' : '"Done" works at any time') },
  { tab: 'general', says: /arriv|customers? (hears?|is told)|told the time/, make: (w) => { const n = minutesSaid(w); return /exact/.test(w) || no(w) ? { window: 0 } : n ? { window: Math.min(240, Math.max(15, n)) } : undefined; }, asks: 'How long is the arrival window, or the exact time?', now: (r) => (r.window ? `the customer hears an arrival window of ${span(r.window)}` : 'the customer hears the exact time') },
  { tab: 'rules', says: /date.?based|range.?based|\bseason\b|\b(book\w*|only|open)\b.*\b(from|between)\b.+\b(to|until|till|and)\b/, make: (w, r) => { if (/range.?based|days ahead|no dates/.test(w)) return { bookDates: undefined }; const m = w.match(/\b(?:from|between)\b (.+?) (?:to|until|till|and) (.+)$/), a = m && readDay(m[1]), b = m && readDay(m[2]); if (!a || !b) return undefined; const to = +b < +a ? new Date(new Date(b).setFullYear(b.getFullYear() + 1)) : b; return { bookDates: { from: dayKey(a), to: dayKey(to) }, bookAhead: r.bookAhead }; }, asks: 'From which day to which day?', now: (r) => (r.bookDates ? `customers can book from ${say(r.bookDates.from)} to ${say(r.bookDates.to)}, not before and not after` : `customers can book up to ${many(r.bookAhead, 'day')} ahead`) },
  { tab: 'rules', says: /how far|ahead of time|weeks? ahead|days? ahead|months?/, make: (w) => { const n = /month/.test(w) ? (num(w) ?? 1) * 30 : Math.round((minutesSaid(w) ?? 0) / day) || num(w); return n ? { bookAhead: Math.min(90, Math.max(1, n)), bookDates: undefined } : undefined; }, asks: 'How many days ahead can they book?', now: (r) => `customers can book up to ${many(r.bookAhead, 'day')} ahead` },
  { tab: 'rules', says: /soon|notice|earliest|short term/, make: (w) => { const n = minutesSaid(w); return n === undefined ? undefined : { lead: Math.max(20, n) }; }, asks: 'How much notice do you need?', now: (r) => (r.lead <= 20 ? 'customers can book right away' : `customers can book from ${r.lead < day ? span(r.lead) : many(Math.round((r.lead / day) * 10) / 10, 'day')} ahead`) },
  { tab: 'rules', says: /slot|between (times|starts)|apart|every (half|quarter|hour|\d)|start times/, make: (w) => { const n = minutesSaid(w.replace(/every (half|quarter)/, '$1 of an')) ?? (/every hour/.test(w) ? 60 : /half/.test(w) ? 30 : undefined); return n ? { step: Math.min(240, Math.max(10, n)) } : undefined; }, asks: 'How far apart?', now: (r) => `start times are offered every ${span(r.step)}` },
  { tab: 'rules', says: /request|at once|instant|right away|look first|approve|by (itself|themselves)/, make: (w) => ({ how: /instant|at once|right away|by (itself|themselves)|no requests?|not a request/.test(w) && !/only requests?|(not|nothing|never|no one|nobody) .{0,14}(at once|instant|right away|by (itself|themselves))/.test(w) ? 'instant' : 'request' }), now: (r) => (r.how === 'instant' ? 'what a customer picks is booked at once' : 'customers send a request, and you schedule the visit') },
  { tab: 'page', says: /prices?|how much/, make: (w, r) => ({ page: { ...r.page, prices: !no(w) } }), now: (r) => `prices ${r.page.prices ? 'stand' : "don't stand"} on the booking page` },
  { tab: 'rules', says: /window|only (a |the )?(date|day)|date only|exact|pick (a )?(time|date|day)|time slot/, make: (w) => ({ pick: /only (a |the )?(date|day)|date only|no time|(date|day) (and )?no/.test(w) ? 'date' : /window/.test(w) && !no(w) ? 'window' : 'time' }), now: (r) => (r.pick === 'date' ? 'customers pick only a date' : r.pick === 'window' ? `customers pick a date and a window: ${r.windows.map(windowWords).join(', ')}` : 'customers pick a date and an exact time') },
];

/** Changes it in the store. Gives back where it stands and what's true now. */
export function sayField(get: () => StoreState, what: string, to: string): { tab: string; did: string } {
  const w = what.toLowerCase().trim(), v = to.toLowerCase().trim(), both = `${w} ${v}`.trim(), s = get(), r = rulesOf(s);
  // a word for a state gets another name
  const label = labelsOf(r).find((x) => w.includes(x.name.toLowerCase())), named = to.replace(/^["“']|["”'.]$/g, '').trim(), sends = /\b(text|message|notif|email|tell|hear|write|bell)/.test(both), flip = /^(on|off|yes|no|true|false|stop|start)?$/.test(v);
  if (label && named && !flip && !sends) { s.setLabels(labelsOf(r).map((x) => (x.id === label.id ? { ...x, name: named } : x))); const now = labelsOf(rulesOf(get())).find((x) => x.id === label.id)!; return { tab: 'statuses', did: `"${label.name}" is called "${now.name}" now, on the board, in the lists and on the phones` }; }
  if (sends || /schedul|en route|on (my|the) way/.test(w)) {
    const off = no(both), office = /office|bell|me\b|us\b/.test(both) && OFFICE.find((n) => new RegExp({ request: 'request', completed: 'complet|done|finish', noshow: 'nobody|no.?show|not (home|there)', cancelled: 'cancel' }[n.id]).test(both)); if (office) { s.setFieldRules({ office: { ...r.office, [office.id]: !off } }); return { tab: 'office', did: `your office ${off ? "isn't told any more" : 'is told'}: ${office.name.toLowerCase()}` }; }
    const n = /mov|resched|chang|another (time|hour)/.test(both) ? CUSTOMER[2] : /way|en route|driving/.test(both) ? CUSTOMER[3] : /complet|done|finish|after/.test(both) ? CUSTOMER[4] : /cancel/.test(both) ? CUSTOMER[5] : /request/.test(both) ? CUSTOMER[0] : /schedul|book|new visit|when somebody comes/.test(both) ? CUSTOMER[1] : undefined;
    if (n) { switchNote(s, n, !off); const now = noteNow(get(), n); return { tab: 'messages', did: `"${n.name}" is ${now.on ? `on. The customer gets: "${now.text}"` : "off, customers don't get it any more"}` }; } if (sends) throw new Problem(`Which one? There's ${CUSTOMER.map((x) => x.name.toLowerCase()).join(', ')}.`);
  }
  if (/booking page|title|headline/.test(w) && named && !/price|look|duration/.test(both)) { s.setFieldRules({ page: { ...r.page, title: named } }); return { tab: 'page', did: `on top of the booking page stands "${rulesOf(get()).page.title}"` }; }
  const hit = RULES.find((x) => x.says.test(w)) ?? RULES.find((x) => x.says.test(both)); if (!hit) throw new Problem('Which setting? I can change how customers book, what they pay, the arrival window, the words for a visit, and who gets which message.');
  const patch = hit.make(both, r); if (!patch) throw new Problem(hit.asks ?? 'To what?'); s.setFieldRules(patch); return { tab: hit.tab, did: hit.now(rulesOf(get())) };
}
