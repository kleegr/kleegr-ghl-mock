/**
 * "Which house is losing me money": wherever one line says what it may cost and what's spent on it (his own "House costs" too), the one that stands worst, with both numbers,
 * and that line is shown on its own page. Where only prices stand and nothing of what they cost him, it says so and doesn't guess.
 */
import type { ID, ListField, ListRow, OwnList } from '@/types';
import { first, listOf, moneyOf, v } from './askBig';
import type { State } from './askRead';
import { usd } from '@/store/base';

const LOSE = /\b(?:los(?:e|es|ing|t)|loos(?:e|es|ing))\b(?: \w+){0,3} money\b|\bmoney\b(?: \w+){0,3} (?:los|loos)(?:e|es|ing|t)\b|\bover (?:the |my |our |its |their )?budget\b|\b(?:costs?|costing) (?:me |us )?(?:too much|more than)\b|\bclosest to (?:the |its )?(?:budget|limit)\b|\b(?:eats?|eating)(?: up)? (?:all )?(?:my|the|our) (?:money|budget)\b/i;
const MAY = [/^budget/i, /may (?:cost|spend)/i, /^planned|^plan$/i, /^estimate/i, /^(?:agreed|price|all together)$/i], GONE = [/^spent/i, /spent/i, /^costs? until now/i, /^paid out/i, /^(?:real |actual )?costs?$/i, /^cost so far/i, /^used/i];
const col = (l: OwnList, names: RegExp[], not?: ListField) => { const m = moneyOf(l); for (const n of names) { const f = m.find((x) => x !== not && n.test(x.name)); if (f) return f; } return undefined; };
const $ = (n: number) => usd(Math.round(n)), named = (l: OwnList, r: ListRow) => String(r.values[first(l).id] ?? '').split(',')[0].trim();
const cols = (l: OwnList) => { const may = col(l, MAY), gone = col(l, GONE, may); return may && gone && l.rows.length > 1 ? { l, may, gone } : undefined; };

export interface Loses { list?: ID; row?: ID; say: string }
export const asksLoss = (q: string) => LOSE.test(q.replace(/[^\w\s]+/g, ' ')) && /\b(?:which|what|who|where|show|any|is there|are we|am i)\b/i.test(q);
/** `path`: the page he's on. A list of his own that's open goes first. */
export function loses(question: string, s: State, path = ''): Loses | undefined {
  if (!asksLoss(question)) return undefined; const at = path.match(/^\/lists\/([^?#/]+)/)?.[1], open = s.lists.find((l) => l.id === at), noun = question.toLowerCase().match(/\b(?:which|what|any|the|my|our)(?: of (?:my|the|our))? ([a-z]+)/)?.[1]?.replace(/^ones?$/, 'project') ?? '';
  const his = open && cols(open), l = his ?? (() => { const w = noun && listOf(noun, s); return w ? cols(w) : undefined; })() ?? (noun ? s.lists.filter((x) => /_new_/.test(x.id)).map(cols).find((x) => x && (x.l.one.toLowerCase() === noun.replace(/s$/, '') || first(x.l).name.toLowerCase() === noun.replace(/s$/, ''))) : undefined);
  if (l && !(moneyOf(l.l).some((f) => /we (?:should )?keep|stays? with us/i.test(f.name)) && !his)) {
    const r = l.l.rows.map((x) => ({ x, may: v(l.l, x, l.may), gone: v(l.l, x, l.gone) })).filter((x) => x.may > 0 && x.gone > 0).sort((a, b) => b.gone / b.may - a.gone / a.may); if (!r.length) return { list: l.l.id, say: `Nothing is spent on any of them yet, so none is losing you money.` };
    const over = r.filter((x) => x.gone > x.may), a = r[0], n = named(l.l, a.x), also = over.slice(1, 3).map((x) => named(l.l, x.x));
    return { list: l.l.id, row: a.x.id, say: over.length ? `${n}. ${$(a.gone)} is spent and the ${/price|together|agreed/i.test(l.may.name) ? 'price' : 'budget'} was ${$(a.may)}, so that's ${$(a.gone - a.may)} over.${also.length ? ` ${also.join(' and ')} ${also.length > 1 ? 'are' : 'is'} over too.` : r[1] ? ' The others are still under.' : ''}` : `None is over yet. ${n} is the one to watch: ${$(a.gone)} of ${$(a.may)} is gone${Math.round((a.gone / a.may) * 100) >= 50 ? `, ${Math.round((a.gone / a.may) * 100)} percent` : ''}.` };
  }
  const w = noun ? listOf(noun, s) : undefined; if (w && col(w, MAY) && !col(w, GONE) && !moneyOf(w).some((f) => /keep|stays?|left to spend|costs?/i.test(f.name))) return { list: w.id, say: `Your ${w.many.toLowerCase()} have a price in here, but not what each one cost you. Put in what you spend on them, and I'll tell you which one loses you money.` };
  return undefined;
}
/** The same question the way the counting knows it: "which one is losing me money" with a builder means his houses. */
export function lossSaid(question: string, s: State): string {
  if (!asksLoss(question)) return question; const has = (l?: OwnList) => (l && moneyOf(l).some((f) => /we (?:should )?keep|stays? with us/i.test(f.name)) ? l : undefined), l = has(question.toLowerCase().match(/[a-z]+/g)!.filter((w) => w.length > 2).map((w) => listOf(w, s)).find(has)) ?? (/\bone\b/i.test(question) ? has(listOf('project', s)) : undefined);
  return l && !/budget/i.test(question) ? `Which ${l.one.toLowerCase().split(' ').pop()} is losing money?` : question.replace(/\bloos(e|es|ing)\b/gi, 'los$1').replace(/\b(los\w+) (?:me|us|my|our) (?=money)/gi, '$1 ');
}
