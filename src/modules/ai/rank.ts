/**
 * "Which store sells the most?", "which project is worth the most", "which store has the most returns": the best and the worst out of his own lists. No trade is named here: the thing he asks about is a list of his,
 * or a choice another list is split by, and what he measures is that list's own money or number.
 */
import { usd } from '@/store/base';
import type { State } from './askRead';

/** He says shop, the page says branches: the same places. */ const PLACE = /^(?:shop|store|branch|branche|location|office|place|site|showroom|warehouse|clinic)$/;
const stem = (w: string) => w.toLowerCase().replace(/ies$/, 'y').replace(/(?<=[a-z]{3})s$/, '');
const TOP = /\b(?:most|best|top|highest|biggest|strongest|more than the (?:others|rest))\b/, LOW = /\b(?:least|worst|fewest|lowest|smallest|weak|weakest|behind)\b/;
/** What he measures, and the column that has it. */
const BY: [RegExp, RegExp][] = [[/\b(?:returns?|returned|gives? back|given back|refunds?)\b/, /back|return/i], [/\b(?:people|workers|staff|men)\b/, /people|staff|workers/i], [/\b(?:owes?|unpaid|still open)\b/, /owe|to pay|open/i], [/\b(?:late|behind on)\b/, /late/i], [/\b(?:cost|costs|spend|spends)\b/, /cost|spent/i], [/\b(?:keep|profit|earn|margin)\b/, /keep|profit|margin/i]];
const NO = /goal|before|given back|owe|may |late|left|to pay|paid down|off by/i;

export interface Ranked { say: string; aloud: string; path: string; label: string; rows: { id: string; cells: string[] }[]; head: string[] }
export function ranked(question: string, s: State): Ranked | undefined {
  const q = ` ${question.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim()} `, m = q.match(/ (?:which|what|who|whose) (?:one )?(?:of (?:my|our|the) )?([a-z]+)( .*)$/); if (!m || !(TOP.test(m[2]) || LOW.test(m[2]))) return undefined;
  const thing = stem(m[1]), rest = m[2], down = LOW.test(rest) && !TOP.test(rest), tell = (l: { id: string; name: string; v: number; show: string }[], what: string, path: string, label: string): Ranked | undefined => {
    const o = [...l].sort((a, b) => (down ? a.v - b.v : b.v - a.v)); if (o.length < 2 || o[0].v === o[o.length - 1].v) return undefined; const [a, b] = o, z = o[o.length - 1];
    const aloud = `${a.name}, with ${a.show}${what ? ` ${what}` : ''}. Then ${b.name}, ${b.show}.${o.length > 2 ? ` ${down ? 'The best' : 'The last'} is ${z.name}, ${z.show}.` : ''}`; return { say: aloud, aloud, path, label, head: [m[1].replace(/^./, (x) => x.toUpperCase()), what || 'How much'], rows: o.map((x) => ({ id: x.id, cells: [x.name, x.show] })) };
  };
  // another list is split by it: "which store has the most returns"
  for (const l of s.lists) { const last = stem(l.many.split(' ').pop()!), f = l.fields.find((x) => x.type === 'choice' && stem(x.name) === thing); if (!f || !rest.split(' ').some((w) => w && stem(w) === last)) continue; const n = new Map<string, number>(); for (const r of l.rows) { const k = String(r.values[f.id] ?? ''); if (k) n.set(k, (n.get(k) ?? 0) + 1); }
    const r = tell([...n].map(([k, v]) => ({ id: k, name: k, v, show: String(v) })), l.many.toLowerCase(), `/lists/${l.id}`, l.many); if (r) return r; }
  const own = s.lists.find((l) => stem(l.many) === thing || stem(l.one) === thing) ?? (PLACE.test(thing) ? s.lists.find((l) => PLACE.test(stem(l.many)) || PLACE.test(stem(l.one))) : undefined), col = own?.fields.filter((f) => f.type === 'money' || f.type === 'number') ?? []; if (!own || !col.length) return undefined;
  const by = BY.find(([w]) => w.test(rest)), f = by ? col.find((x) => by[1].test(x.name)) : col.find((x) => x.type === 'money' && !NO.test(x.name)) ?? col[0]; if (!f) return undefined;
  const split = own.fields.find((x) => x.type === 'choice' && stem(x.name) === thing), first = split ?? own.fields.find((x) => x.type === 'text') ?? own.fields[0], v = new Map<string, number>(); for (const r of own.rows) { const k = String(r.values[first.id] ?? ''); if (k) v.set(k, (v.get(k) ?? 0) + (Number(r.values[f.id]) || 0)); }
  const when = f.name.match(/^last (.+)$/i); return tell([...v].map(([k, x]) => ({ id: k, name: k, v: x, show: f.type === 'money' ? usd(Math.round(x)) : String(Math.round(x)) })), when ? `in the last ${when[1].toLowerCase().replace(/\b4\b/, 'four')}` : f.type === 'number' ? f.name.toLowerCase() : '', `/lists/${own.id}`, own.many);
}
