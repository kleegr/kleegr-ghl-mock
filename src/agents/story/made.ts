/**
 * WHICH STORY IS HIS. One of the ten that were written for his trade, or, for every other trade, one out of the customer his Kleegr has already (demo/comers.ts, acts/tour/ways.ts): what they want, which board, which calendar, what it costs. When the
 * deeper AI wrote him one meanwhile, that one (`wrote`). Calls are his trouble: then his customer calls.
 */
import { S } from './glass';
import { comer } from '../demo/comers';
import { knowsOf } from '../demo/stage';
import { MORE } from './more';
import { TALES } from './tales';
import type { Notes, Tale } from './types';

/** Close, and still not the same: a roofer is no basement, a barber washes no wigs. */
const NOT: Record<string, RegExp> = { contractor: /roof|paint|floor|kitchen|cabinet|window|fence|landscap|pav(?:ing|er)|mason|electric|plumb|hvac|concrete|demolition|steel|tile|insulat/i, wigs: /barber|nail|\bspa\b|brow|lash|tan/i, medical: /dent|orthodon|therap|eye|optic|chiro|physical|speech|vet/i, phones: /answering|repair only/i, property: /insurance|clean/i, electrician: /store|supply|supplies|wholesale/i, plumber: /store|supply|supplies|wholesale/i, caterer: /restaurant supply/i, wholesale: /electric|plumb/i };
const CALLS = /\bcall(?:s|ing|ed)?\b|\bphone\b.*\b(?:ring|nonstop|all day|busy)|voice ?mail|pick(?:s|ing)? up/i;
/** Written by the deeper AI for a trade nobody prepared. */ export const wrote = new Map<string, Tale>();
export const keyOf = (n: Notes): string => n.does.trim().toLowerCase();

export function preparedFor(n: Notes): Tale | undefined { const kit = S().plan.kit ?? '', w = n.does, no = (t: Tale) => NOT[t.id]?.test(w); return TALES.find((t) => t.hears?.test(w) && !no(t)) ?? MORE.find((t) => t.hears?.test(w)) ?? TALES.find((t) => t.kits?.includes(kit) && kit !== 'own-wholesale' && !no(t) && !/^(?:contractor|wigs|medical)$/.test(t.id)); }
/** Out of the customer his Kleegr has: theirs are the words, the board, the day and the sum. */
function pattern(n: Notes): Tale {
  const w = comer(n, S().plan.kit ?? '', knowsOf(n)), steps = w.steps.length > 1 ? w.steps : [0, 1], last = steps[steps.length - 1];
  return { id: 'his', who: [[w.first, w.last], ['Karen', 'Walsh'], ['Shimon', 'Katz']], in: { way: 'whatsapp', says: w.says, about: w.about }, answer: w.smart.replace(/^Hi \w+[!,]?/, 'Hi {first}!'), yes: w.yes, card: w.card, ...(w.board ? { board: new RegExp(`^${w.board.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) } : {}),
    steps: { new: steps[0], yes: steps[1], says: true, done: steps[Math.max(1, steps.length - 2)], paid: last }, has: { on: 'calendar', calendar: w.day[0], title: w.day[1], hour: 10, minutes: w.day[2] }, done: 'All done', bill: w.sum.map(([a, b, q]) => (q ? [a, b, q] : [a, b])), ...(w.worth ? { worth: w.worth } : {}), end: { stars: w.stars },
    say: ['they write the way they like, and it does not matter who sits in the office: it lands in one list, and nobody misses it', 'they get an answer in a minute, also when you are in the middle of something, and do not ask the next one', 'nobody has to remember it: it stays on the board until it is done', '{who} sees it on the phone, and you did not have to call anybody', 'the bill is out the same minute, and nobody writes it at night', 'the money comes in without anybody running after it', 'it asks for the good word by itself, right when they are happy'] };
}
export function taleOf(n: Notes, about = ''): Tale {
  const t = wrote.get(keyOf(n)) ?? preparedFor(n) ?? pattern(n), calls = CALLS.test(`${about}. ${n.hurts.join('. ')}`) && !/whats ?app/i.test(about);
  return calls && t.in.way !== 'call' ? { ...t, in: { ...t.in, way: 'call' }, after: ['Hi {first}, it was good to talk to you. You can write us right here, any time.', 'Thank you!'] } : !calls && t.in.way === 'call' && /whats ?app/i.test(`${about}. ${n.hurts.join('. ')}`) ? { ...t, in: { ...t.in, way: 'whatsapp' } } : t;
}
