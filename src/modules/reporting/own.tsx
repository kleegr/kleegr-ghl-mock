/**
 * "Every Friday I want to know what went out and what came in, each building by itself": a part of a report that shows his own projects, buildings, trucks or stores one under the other, with the money he named.
 * Which list that is, and which columns, it reads out of his words and his lists (ai/askBig.ts). In a report it stands as "list:<list>:<columns>".
 */
import { isMoney, listOf, moneyOf } from '@/modules/ai/askBig';
import { valueOf } from '@/data/sums';
import type { OwnList } from '@/types';
import type { StoreState } from '@/store/useStore';
import { usd } from '../office/kit';

/** What he says, and the columns that have it. */
const SAID: [RegExp, RegExp[]][] = [
  [/\bbilled\b|\bbills? (?:went|go)/, [/^billed(?! us)/i, /^billed in/i]], [/\b(?:came|comes|come|brought|brings) in\b|\bcoming in\b|\bpaid\b|\bget\b|\bincome\b|\bsales\b|\bsells?\b/, [/^paid$/i, /^came in/i, /^brought/i, /^last 4 weeks/i, /^this month/i]],
  [/\b(?:went|goes|go|going) out\b|\bspen[dt]\b|\bcosts?\b|\beats?\b|\bexpenses?\b/, [/^costs? until now/i, /^costs? in/i, /paid until now/i, /^repairs/i, /goes to the owner/i]], [/\bleft\b|\bstill\b|\bopen\b|\bowes?\b/, [/still to bill/i, /left to spend/i, /^owes/i, /still open/i]],
  [/\bprofit|\bkeep|\bmake\b|\bearn|\bstays?\b|\bleft over\b/, [/we (?:should )?keep/i, /stays? with us/i, /we get|our part/i]], [/\bchanges?\b|\bextras?\b/, [/^changes$/i, /^extras$/i]], [/\bbudget\b/, [/^budget$/i, /^may cost/i]], [/\bprice|\bworth\b/, [/^all together$/i, /^price$/i]], [/\bgoals?\b/, [/^goal/i, /over the goal/i]],
];
/** The part he means, or none: he has to say that he wants every one of them by itself. */
export function ownParts(words: string, s: Pick<StoreState, 'lists'>): string[] {
  const q = ` ${words.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ')} `, noun = [...q.matchAll(/ (?:every|each|all(?: the| my| our)?|per|by|for each|for every|of the|of my|of our|which) ([a-z]+)(?= )/g)].map((x) => x[1]).find((w) => !/^(?:it|itself|day|week|month|friday|morning|time)$/.test(w) && listOf(w, s)); if (!noun) return [];
  const l = listOf(noun, s)!, m = moneyOf(l), pick = SAID.flatMap(([w, names]) => (w.test(q) ? [names.map((n) => m.find((f) => n.test(f.name))).find(Boolean)] : [])).filter((f, i, all) => f && all.indexOf(f) === i), usual = [/^paid$|^came in|^last 4 weeks/i, /^costs? until now|^costs? in|^repairs/i, /keep|stays? with us|we get|our part/i].map((n) => m.find((f) => n.test(f.name))).filter(Boolean), cols = (pick.length ? pick : usual.length ? usual : m).slice(0, 4);
  return cols.length ? [`list:${l.id}:${cols.map((f) => f!.id).join(',')}`] : [];
}
const read = (k: string, s: Pick<StoreState, 'lists'>): { l: OwnList; cols: OwnList['fields'] } | undefined => { const [kind, id, ids] = k.split(':'), l = kind === 'list' ? s.lists.find((x) => x.id === id) : undefined, cols = l ? ids.split(',').flatMap((i) => l.fields.find((f) => f.id === i) ?? []) : []; return l && cols.length ? { l, cols } : undefined; };
/** How it's called, on the page and out loud. */
export const ownLabel = (k: string, s: Pick<StoreState, 'lists'>): string | undefined => { const x = read(k, s); return x && `${x.l.many}, each by itself`; };
/** The whole of each column, for the voice: "Paid $1,539,562 and Cost until now $2,814,249". */
export const ownSums = (k: string, s: Pick<StoreState, 'lists'>): string => { const x = read(k, s); return x ? x.cols.map((f) => `${f.name} ${usd(Math.round(x.l.rows.reduce((n, r) => n + (Number(valueOf(x.l, r, f)) || 0), 0)))}`).join(', ') : ''; };

export function OwnPart({ k, s }: { k: string; s: Pick<StoreState, 'lists'> }) {
  const x = read(k, s); if (!x) return null; const { l, cols } = x, name = l.fields.find((f) => f.type === 'text') ?? l.fields[0], n = (r: OwnList['rows'][number], f: OwnList['fields'][number]) => Number(valueOf(l, r, f)) || 0, rows = [...l.rows].sort((a, b) => n(b, cols[0]) - n(a, cols[0])), show = (v: number, f: OwnList['fields'][number]) => (isMoney(l, f) ? usd(Math.round(v)) : String(Math.round(v)));
  return <div className="overflow-x-auto"><table className="w-full text-13"><thead><tr className="border-b border-line text-left text-ink-gray"><th className="px-4 py-2.5 font-medium">{l.one}</th>{cols.map((f) => <th key={f.id} className="px-4 py-2.5 text-right font-medium">{f.name}</th>)}</tr></thead>
    <tbody>{rows.slice(0, 20).map((r) => <tr key={r.id} data-piece="row" className="border-b border-line"><td className="px-4 py-2 font-medium text-ink">{String(r.values[name.id] ?? '')}</td>{cols.map((f) => <td key={f.id} className={`px-4 py-2 text-right tabular-nums ${n(r, f) < 0 ? 'text-bad' : 'text-ink-muted'}`}>{show(n(r, f), f)}</td>)}</tr>)}
      <tr className="bg-surface-sunken font-semibold text-ink"><td className="px-4 py-2.5">All {l.rows.length}</td>{cols.map((f) => <td key={f.id} className="px-4 py-2.5 text-right tabular-nums">{show(l.rows.reduce((t, r) => t + n(r, f), 0), f)}</td>)}</tr></tbody></table></div>;
}
