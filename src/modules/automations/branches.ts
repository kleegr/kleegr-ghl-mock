/** The branches of an If / else as one row: "VIP", "Wants a price", and "None" for everybody else. In the workflow the second one is an if by itself, alone in the `no` of the first (types, Step.elseIf). */
import { testLabel } from '@/data/spoken';
import { newId } from '@/store/base';
import type { Cond, ID, Step } from '@/types';

export interface Way { id: ID; name?: string; conds: Cond[]; any?: boolean; steps: Step[] }
export interface Ways { list: Way[]; other?: string; rest: Step[] }
/** The next branch, when there is one. */
export const nextWay = (s: Step): Step | undefined => (s.no?.length === 1 && s.no[0].elseIf ? s.no[0] : undefined);
/** The if itself and the branches behind it. */
export const chainOf = (s: Step): Step[] => { const n = nextWay(s); return n ? [s, ...chainOf(n)] : [s]; };
export const waysOf = (s: Step): Ways => { const l = chainOf(s), last = l[l.length - 1]; return { list: l.map((x) => ({ id: x.id, name: x.way, conds: [x.test, ...(x.tests ?? [])].filter((c): c is Cond => !!c), any: x.any, steps: x.yes ?? [] })), other: last.other, rest: last.no ?? [] }; };
/** "Is tagged "VIP" and wrote back" */
export const condsLine = (l: Cond[], any?: boolean): string => (l.length ? l.map((c, i) => { const w = testLabel(c); return i && /^(The|It|Is|Isn|Not|Wrote|Came|Clicked|Opened|Assigned|From)/.test(w) ? w[0].toLowerCase() + w.slice(1) : w; }).join(any ? ' or ' : ' and ') : 'Choose what to look at');
/** What stands on the sign of a branch. */
export const wayName = (w: Ways, i: number): string => w.list[i]?.name || (w.list.length > 1 ? `Branch ${i + 1}` : 'Yes');
export const otherName = (w: Ways): string => w.other || (w.list.length > 1 ? 'None' : 'No');
/** A split by numbers: every part of what's left gets its share. */
export const isSplit = (w: Ways) => w.list[0]?.conds[0]?.of === 'half';
const shares = (w: Ways): Ways => { if (!isSplit(w)) return w; let left = 100; return { ...w, list: w.list.map((x) => { const n = Math.min(left, Math.max(0, Number(x.conds[0]?.value) || 0)), share = left > 0 ? n / left : 0; left -= n; return { ...x, conds: [{ ...x.conds[0], of: 'half' as const, value: String(n), share }] }; }) }; };
/** Back into the if, as what changes on it. */
export function fromWays(of: Step, ways: Ways): Partial<Step> {
  const w = shares(ways), named = w.list.length > 1 || w.list.some((x) => x.name) || !!w.other, put = (i: number): Partial<Step> => { const x = w.list[i], last = i === w.list.length - 1, [test, ...tests] = x.conds; return { label: condsLine(x.conds, x.any), test, tests: tests.length ? tests : undefined, any: x.any || undefined, way: named ? wayName(w, i) : undefined, yes: x.steps, other: last ? w.other : undefined, no: last ? w.rest : [{ id: w.list[i + 1].id, kind: 'if', elseIf: true, ...put(i + 1) } as Step] }; };
  void of; return put(0);
}
const freshCond = (): Cond => ({ of: 'tag', value: '' });
export const addWay = (w: Ways): Ways => { const split = isSplit(w), used = split ? w.list.reduce((n, x) => n + (Number(x.conds[0]?.value) || 50), 0) : 0; return { ...w, list: [...w.list, { id: newId('st'), conds: split ? [{ of: 'half', value: String(Math.max(0, Math.round((100 - used) / 2))) }] : [freshCond()], steps: [] }] }; };
/** Its steps go with it. The last one can't go: then the whole if goes. */
export const dropWay = (w: Ways, i: number): Ways => (w.list.length < 2 ? w : { ...w, list: w.list.filter((_, n) => n !== i) });
export const setWay = (w: Ways, i: number, p: Partial<Way>): Ways => ({ ...w, list: w.list.map((x, n) => (n === i ? { ...x, ...p } : x)) });
export const swapWay = (w: Ways, i: number, by: 1 | -1): Ways => { const l = [...w.list], j = i + by; if (!l[j]) return w; [l[i], l[j]] = [l[j], l[i]]; return { ...w, list: l }; };
