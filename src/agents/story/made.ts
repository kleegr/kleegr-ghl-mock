/**
 * WHICH STORY IS HIS. One of the ten that were written for his trade, or, for every other trade, one out of what his Kleegr sells already, asked the way people ask his kind of business. When the
 * deeper AI wrote him one meanwhile, that one (`wrote`). Calls are his trouble: then his customer calls.
 */
import { S } from './glass';
import { COMES, DESK, MORE, SELLS, type Seven } from './more';
import { DATES, REST, VISIT } from './rest';
import { TALES } from './tales';
import type { Notes, Tale } from './types';

/** Close, and still not the same: a roofer is no basement, a barber washes no wigs. */
const NOT: Record<string, RegExp> = { contractor: /roof|paint|floor|kitchen|cabinet|window|fence|landscap|pav(?:ing|er)|mason|electric|plumb|hvac|concrete|demolition|steel|tile|insulat/i, wigs: /barber|nail|\bspa\b|brow|lash|tan/i, medical: /dent|orthodon|therap|eye|optic|chiro|physical|speech|vet/i, phones: /answering|repair only/i, property: /insurance|clean/i, electrician: /store|supply|supplies|wholesale/i, plumber: /store|supply|supplies|wholesale/i, caterer: /restaurant supply/i, autorepair: /park(?:ing)?\b/i, trucking: /ice.?cream|food truck/i, cleaning: /chimney|duct|\bvents?\b|carpet store/i, wholesale: /electric|plumb/i };
const CALLS = /\bcall(?:s|ing|ed)?\b|\bphone\b.*\b(?:ring|nonstop|all day|busy)|voice ?mail|pick(?:s|ing)? up/i;
/** Written by the deeper AI for a trade nobody prepared. */ export const wrote = new Map<string, Tale>();
export const keyOf = (): string => S().plan.kit ?? '';

/** A list ("contractor, kitchens and tile") begins with what he is, and a name ends with it ("real estate lawyer", "medical billing"): the first part anything was written for, and in it the word furthest to the right. */
const ends = (t: Tale, w: string): number => { let to = 0; if (t.hears) for (const x of w.matchAll(new RegExp(t.hears.source, 'gi'))) { const end = (x.index ?? 0) + x[0].length; to = Math.max(to, end + (/^\w*/.exec(w.slice(end))?.[0].length ?? 0)); } return to; };
export function preparedFor(n: Notes): Tale | undefined {
  const kit = S().plan.kit ?? '', w = n.does, no = (t: Tale, x = w) => NOT[t.id]?.test(x), all = [...REST, ...TALES, ...MORE], sells = TALES.find((t) => t.id === 'wholesale')!;
  if (sells.hears?.test(w) && !no(sells)) return sells;
  for (const part of [...w.split(/[,;.()\u2013]|\b(?:and|with|for|we|that|who|which|in)\b|&/i), w]) { let best: Tale | undefined, at = 0; for (const t of all) { const to = no(t, part) ? 0 : ends(t, part); if (to > at) { at = to; best = t; } } if (best) return best.id === 'contractor' ? REST.find((t) => t.id === 'newhouse' && t.hears?.test(w)) ?? best : best; }
  return TALES.find((t) => t.kits?.includes(kit) && kit !== 'own-wholesale' && !no(t) && !/^(?:contractor|wigs|medical)$/.test(t.id));
}
/** Somebody drives out, and his Kleegr has no page for that: then it stands in the calendar. */
const fits = (t: Tale): Tale => (t.has.on === 'crew' && !S().visits.length ? { ...t, has: { ...t.has, on: 'calendar', calendar: t.has.calendar ?? /look|measur|job|goes out|deliver|ride|come|appoint/i } } : t);
/** Nobody wrote one for his trade. What they ask for is the first thing on his own list, with its own price, and how they ask goes by his board: every answer fits its question, whatever he sells. */
type Way = Pick<Tale, 'in' | 'answer' | 'yes' | 'has' | 'later' | 'done' | 'end'> & { say: Seven };
const RENTS = (w: string, p: string): Way => ({ in: { way: 'whatsapp', says: `Hi, is this free next week? ${w}`, about: { Wants: w, When: 'Next week' } }, answer: `It is, ${p}. Should we hold it for you?`, yes: 'Hold it please! I almost asked somebody else', has: { on: 'calendar', calendar: /goes out|come|deliver/i, title: `${w}, for {last}`, hour: 10, minutes: 30 }, later: 'a week later', done: 'It came back, and everything is in order', end: { stars: 'One message, and it was mine for the week.' }, say: DATES });
const ONEDAY = (w: string, p: string): Way => ({ in: { way: 'whatsapp', says: `Hi, are you free on Sunday, June 6? We would like this: ${w}`, about: { Wants: w, Date: 'Sunday, June 6' } }, answer: `We are free, and it\u2019s ${p}. Can we talk {when} about the rest?`, yes: 'Yes, and please hold the date', has: { on: 'calendar', calendar: /talk|office|meet/i, title: 'Talk with {last} about June 6', hour: 10, minutes: 30 }, later: 'a week later', done: 'All is settled, and the date is held', end: { stars: 'We wrote at night, and by morning the date was ours.' }, say: DATES });
const GOODS = (w: string, p: string): Way => ({ in: { way: 'whatsapp', says: `Hi, do you have this right now? ${w}`, about: { Wants: w } }, answer: `We do, ${p}. Should we put it away for you?`, yes: 'Yes please! I\u2019m coming after work', has: { on: 'calendar', calendar: /pick|deliver|come/i, title: `${w}, {last} picks it up`, hour: 13, minutes: 15 }, later: 'the same evening', done: 'It\u2019s here, with your name on it', end: { stars: 'I asked, and an hour later it had my name on it.' }, say: SELLS });
const HOURS = (w: string): Way => ({ in: { way: 'whatsapp', says: `Hi, do you have a time for us this week? ${w}`, about: { For: w } }, answer: 'We do. Is {when} good?', yes: 'That\u2019s good, thank you', has: { on: 'calendar', calendar: /appoint|first|come/i, title: `${w}, {last}`, hour: 10, minutes: 45 }, later: 'after the visit', done: 'They were here, and all is done', end: { stars: 'I had a time in one minute. I didn\u2019t even have to call.' }, say: VISIT });
const COMING = (w: string, p: string): Way => ({ in: { way: 'whatsapp', says: `Hi, can somebody come to us this week? It\u2019s about this: ${w}`, about: { For: w } }, answer: `Yes, it\u2019s ${p}. {who} can be there {when}. Is somebody home?`, yes: 'Yes, the whole day', has: { on: 'crew', title: `${w}, {last}`, hour: 10, minutes: 60 }, later: 'the same afternoon', done: 'All done, and it\u2019s cleaned up', end: { stars: 'They told me when, and they came when they said.' }, say: COMES });
const PAPERS = (w: string, p: string): Way => ({ in: { way: 'whatsapp', says: `Hi, we need this, and it\u2019s urgent: ${w}. Can you take it?`, about: { Wants: w } }, answer: `We can, it\u2019s ${p}. Can we talk {when}?`, yes: 'Yes, that\u2019s good. Thank you!', has: { on: 'calendar', calendar: /first|talk|meet/i, title: 'First talk with {last}', hour: 10, minutes: 30 }, later: 'three days later', done: 'It\u2019s done, and it\u2019s in your email', end: { stars: 'I got an answer before I found the next number.' }, say: DESK });
export function pattern(): { tale: Tale; kind: string } {
  const s = S(), b = s.pipelines.find((p) => p.name !== 'Companies') ?? s.pipelines[0], l = [...(b?.stages ?? [])].sort((x, y) => x.order - y.order).map((x) => x.name), all = l.join(', '), at = (r: RegExp, or: number) => { const i = l.slice(0, -1).findIndex((x) => r.test(x)); return i < 0 ? or : i; };
  const p = s.products.find((x) => x.price > 0 && !/^(?:one hour|first|order it|come and)/i.test(x.name)) ?? s.products.find((x) => x.price > 0), what = p?.name ?? 'The usual', price = p?.price ?? 240, end = Math.max(0, l.length - 2);
  const [how, kind] = /asked for a day|is it free/i.test(all) ? ([RENTS, 'rents'] as const) : /asked for a date|deposit/i.test(all) ? ([ONEDAY, 'date'] as const) : s.visits.length > 5 ? ([COMING, 'comes'] as const) : /stamped|pages/i.test(all) ? ([PAPERS, 'papers'] as const) : /picked up|on the shelf|order is in/i.test(all) ? ([GOODS, 'store'] as const) : /was here|comes back|has a time/i.test(all) ? ([HOURS, 'visit'] as const) : ([PAPERS, 'papers'] as const);
  return { kind, tale: { id: 'his', who: [['Shimon', 'Katz'], ['Karen', 'Walsh'], ['Yanky', 'Gross']], card: `${what}, {last}`, steps: { new: 0, yes: at(/\b(?:yes|booked|ordered|order is in|deposit|held|taken|has a day|day is set|has a time|signed|calendar|put away)\b/i, 0), done: at(/\b(?:here|ready|done|finished|was here|came back|cleaned|right|everything set|delivered|in work|stamped|shelf)\b/i, end), paid: end }, bill: [[what, price]], ...how(what, `$${price.toLocaleString('en-US')}`) } };
}
export function taleOf(n: Notes, about = ''): Tale {
  const t = fits(wrote.get(keyOf()) ?? preparedFor(n) ?? pattern().tale), calls = CALLS.test(`${about}. ${n.hurts.join('. ')}`) && !/whats ?app/i.test(about);
  return calls && t.in.way !== 'call' ? { ...t, in: { ...t.in, way: 'call' }, after: ['Hi {first}, it was good to talk to you. You can write us right here, any time.', 'Thank you!'] } : !calls && t.in.way === 'call' && /whats ?app/i.test(`${about}. ${n.hurts.join('. ')}`) ? { ...t, in: { ...t.in, way: 'whatsapp' } } : t;
}
