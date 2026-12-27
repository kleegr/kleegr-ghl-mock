/**
 * What the boss of a bigger company asks at the end of the week, counted out of his own lists: "which building eats the most money", "where do I lose money", "how much is left on every project", "who's behind",
 * "what does Ridge Road cost me", "how does Ridge Road stand", "which sub do I owe the most", "what waits for my yes". No trade is named here. A project, a building, a truck or a store is a list that has several
 * kinds of money in it; what stands under "Behind", "Late" or "Needs your yes" says the rest. When nothing in here has the answer it says nothing, and the usual questions go on (ask.ts).
 */
import { usd } from '@/store/base';
import { valueOf } from '@/data/sums';
import type { ListField, ListRow, OwnList } from '@/types';
import type { State } from './askRead';

export interface Big { topic: string; say: string; aloud: string; label: string; path: string; focus?: [string, string]; head: string[]; right: number[]; rows: { id: string; cells: string[] }[]; next?: string[] }
const stem = (w: string) => w.toLowerCase().replace(/ies$/, 'y').replace(/(?<=[a-z]{3})s$/, ''), low = (w: string) => (/^[A-Z][a-z]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w), $ = (n: number) => usd(Math.round(n));
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'], num = (n: number) => COUNT[n] ?? String(n), and = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);
/** One name for the same thing: he builds "buildings", his list says "projects". */
const PLACE = /^(?:building|project|house|job|site|place|property|development)$/;
export const isMoney = (l: OwnList, f: ListField) => f.type === 'money' || (f.type === 'sum' && l.fields.some((x) => x.type === 'money' && f.sum?.includes(`[${x.name}]`)));
export const moneyOf = (l: OwnList) => l.fields.filter((f) => isMoney(l, f)), first = (l: OwnList) => l.fields.find((f) => f.type === 'text') ?? l.fields[0], v = (l: OwnList, r: ListRow, f: ListField) => Number(valueOf(l, r, f)) || 0;
const nameIn = (l: OwnList, r: ListRow) => String(r.values[first(l).id] ?? ''), short = (w: string) => w.split(',')[0].trim();
/** "Buying", "Coming in", "All repairs": how one says so many of them. */
const plural = (l: OwnList, n: number) => (n === 1 ? low(l.one) : /ing(?: in)?$/i.test(l.many) ? 'orders' : low(l.many.replace(/^All /, '').replace(/^./, (x) => x.toUpperCase())));
/** The list where one line is one of them, with the most kinds of money. */
export function listOf(noun: string, s: Pick<State, 'lists'>): OwnList | undefined {
  const w = stem(noun), fits = s.lists.filter((l) => moneyOf(l).length >= 2 && l.rows.length > 1 && (stem(l.one) === w || stem(l.many) === w || stem(l.one.split(' ').pop()!) === w || stem(first(l).name) === w || (PLACE.test(w) && (PLACE.test(stem(l.one)) || PLACE.test(stem(l.one.split(' ').pop()!)) || (PLACE.test(stem(first(l).name)) && new Set(l.rows.map((r) => nameIn(l, r))).size === l.rows.length)))));
  return fits.sort((a, b) => moneyOf(b).length - moneyOf(a).length)[0];
}
const col = (l: OwnList, ...names: RegExp[]) => { const m = moneyOf(l); for (const n of names) { const f = m.find((x) => n.test(x.name)); if (f) return f; } return undefined; };
/** What he measures: his word, the column, and how one says it. */
const MEASURE: { word: RegExp; col: RegExp[]; one: (n: string) => string; all: string; down?: boolean }[] = [
  { word: /\b(?:los(?:e|es|ing)|lost)\b.*\b(?:money|on)\b|\bmoney\b.*\blos/, col: [/we (?:should )?keep/i, /stays? with us/i, /profit|margin/i], one: (n) => `you keep ${n}`, all: 'to keep', down: true },
  { word: /\b(?:eats?|eating|swallows?|burns?|costs?|costing|spen[dt]|expensive|takes? the most money|money pit)\b/, col: [/^costs? until now/i, /^costs? in/i, /^costs? us/i, /^costs?\b/i, /paid until now/i, /^repairs/i], one: (n) => `it cost you ${n}`, all: 'spent' },
  { word: /\b(?:makes?|making|made|earns?|brings?|leaves? me|profit\w*|keeps?)\b/, col: [/we (?:should )?keep/i, /stays? with us/i, /we get/i, /profit|margin/i, /brought|came in/i], one: (n) => `you keep ${n}`, all: 'to keep' },
  { word: /\bowes?\b|\bowed\b/, col: [/^owes?\b/i, /^open$/i, /still open/i], one: (n) => `${n} is open`, all: 'open' },
  { word: /\bchange|\bextras?\b/, col: [/^changes$/i, /^extras$/i], one: (n) => `${n} in changes`, all: 'in changes' },
  { word: /\b(?:left|remain\w*|still)\b/, col: [/still to bill/i, /left to spend/i, /still to pay/i, /^owes/i], one: (n) => `${n} is left to bill`, all: 'left to bill' },
  { word: /\bbilled\b|\b(?:did|do) (?:we|i) bill\b/, col: [/^billed(?! us)/i], one: (n) => `${n} is billed`, all: 'billed' },
];
const TOP = /\b(?:most|best|top|highest|biggest)\b/, LOW = /\b(?:least|worst|lowest|smallest)\b/;

export function bigAsk(question: string, s: State): Big | undefined {
  const q = ` ${question.toLowerCase().replace(/[\u2018\u2019]/g, '\'').replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim()} `; if (!s.lists.length || / (?:how do i|can you|can i|make|add|send|tell him|remind) /.test(q)) return undefined;

  // what waits for his yes, wherever it stands
  if (/ (?:my yes|my ok(?:ay)?|my approval|my signature|approve|to sign off|sign off) /.test(q) && / (?:what|how (?:much|many)|which|anything|is there|do i have|show|who) /.test(q)) {
    const l = s.lists.flatMap((x) => { const f = x.fields.find((y) => y.type === 'choice' && y.options?.includes('Needs your yes')), rows = f ? x.rows.filter((r) => r.values[f.id] === 'Needs your yes') : [], m = col(x, /^(?:amount|price|to pay|worth|together|all together|costs?)$/i) ?? moneyOf(x)[0]; return rows.length ? [{ x, rows, m, sum: m ? rows.reduce((n, r) => n + v(x, r, m), 0) : 0 }] : []; }); if (!l.length) return undefined;
    const n = l.reduce((a, b) => a + b.rows.length, 0), all = l.reduce((a, b) => a + b.sum, 0), big = [...l].sort((a, b) => b.sum - a.sum)[0], say = `${num(n)} ${n === 1 ? 'thing waits' : 'things wait'} for your yes${all ? `, ${$(all)} together` : ''}: ${and(l.map((y) => (/^needs your yes$/i.test(y.x.many) ? `${y.rows.length} ${y.rows.length === 1 ? 'question' : 'questions'}` : `${y.rows.length} ${plural(y.x, y.rows.length)}`)).slice(0, 5))}.`;
    return { topic: 'yes', say, aloud: say, label: `Open ${low(big.x.many)}`, path: `/lists/${big.x.id}`, head: ['What', 'Where', 'How much'], right: [2], rows: l.flatMap((y) => y.rows.map((r) => ({ id: r.id, cells: [whatOf(y.x, r), y.x.many, y.m ? $(v(y.x, r, y.m)) : ''] }))).slice(0, 14) };
  }

  // what he owes to those who work for him, or bring him things
  const mine = q.match(/ (?:do|did|what|how much) (?:do )?(?:i|we) (?:still )?owe (?:the |my |our |to )*(.*)$/) ?? q.match(/ which (.+?) (?:do|did) (?:i|we) (?:still )?owe /);
  if (mine) { const who = q.match(/\b(subs?|subcontractors?|makers?|suppliers?|vendors?|owners?)\b/)?.[1], key = who ? stem(who).replace('subcontractor', 'sub').replace(/supplier|vendor/, 'maker') : ''; const l = key && s.lists.find((x) => x.fields.some((f) => stem(f.name) === key || (key === 'owner' && /goes to the owner/i.test(f.name))) && x.fields.some((f) => f.type === 'choice' && f.options?.some((o) => /^(?:paid|sent)$/i.test(o))) && moneyOf(x).length);
    if (l) { const f = l.fields.find((x) => stem(x.name) === key), m = col(l, /to pay|goes to the owner/i, /amount/i)!, at = l.fields.find((x) => x.type === 'choice' && x.options?.some((o) => /^(?:paid|sent)$/i.test(o)))!; if (f && m) { const by = new Map<string, number>(); for (const r of l.rows) if (!/^(?:paid|sent|sent back|called off)$/i.test(String(r.values[at.id] ?? ''))) { const k = f.type === 'customer' ? nameOf(s, String(r.values[f.id])) : String(r.values[f.id] ?? ''); if (k) by.set(k, (by.get(k) ?? 0) + v(l, r, m)); }
      const o = [...by].sort((a, b) => b[1] - a[1]), all = o.reduce((n, x) => n + x[1], 0); if (o.length) { const say = TOP.test(q) ? `${o[0][0]}: ${$(o[0][1])}.${o[1] ? ` Then ${o[1][0]}, ${$(o[1][1])}.` : ''} All ${o.length} together, ${$(all)}.` : `You owe ${$(all)} to ${o.length} of them. The most to ${o[0][0]}: ${$(o[0][1])}.`; return { topic: 'mine', say, aloud: say, label: `Open ${low(l.many)}`, path: `/lists/${l.id}`, head: ['Who', 'How much'], right: [1], rows: o.slice(0, 12).map(([k, n]) => ({ id: k, cells: [k, $(n)] })) }; } } }
    if (key && key !== 'owner') return { topic: 'mine', say: `What you owe the ${key}s doesn't stand in here. I only see what customers owe you.`, aloud: `What you owe the ${key}s doesn't stand in here yet. We can make a list for their bills, with your yes on each.`, label: 'Open Payments', path: '/payments?tab=invoices', head: [], right: [], rows: [] }; }

  // who's behind: the projects, not the ones who pay late
  if (/ (?:behind|late|delayed|not on time|running over|stuck) /.test(q) && !/ (?:pay|pays|paid|paying|payment|payments|bill|bills|rent|invoice|invoices|owe|owes|people|workers|worker|came|come) /.test(q) && / (?:who|who's|whos|which|what|what's|whats|anybody|anything|any|is|are|how many) /.test(q)) {
    const has = (x: OwnList) => x.fields.find((f) => f.type === 'choice' && f.options?.includes('Behind')), l = s.lists.find((x) => has(x) && x.rows.some((r) => r.values[has(x)!.id] === 'Behind')); if (l) { const f = has(l)!, r = l.rows.filter((x) => x.values[f.id] === 'Behind'), next = l.fields.find((x) => x.name === 'Next'), wait = l.rows.filter((x) => /^waits/i.test(String(x.values[f.id] ?? '')));
      const what = (x: ListRow) => whatOf(l, x), say = `${num(r.length)} of your ${l.rows.length} ${low(l.many)} ${r.length === 1 ? 'is' : 'are'} behind: ${and(r.slice(0, 3).map((x) => what(x)))}.${next && r[0].values[next.id] ? ` Next at ${short(nameIn(l, r[0]))}: ${low(String(r[0].values[next.id]))}.` : ''}${wait.length ? ` ${num(wait.length)} more ${wait.length === 1 ? 'waits' : 'wait'} for somebody else.` : ''}`;
      return { topic: 'behind', say, aloud: say, label: `Open ${low(l.many)}`, path: `/lists/${l.id}`, head: [l.one, 'Stands at', ...(next ? ['Next'] : [])], right: [], rows: [...r, ...wait].map((x) => ({ id: x.id, cells: [what(x), String(x.values[f.id]), ...(next ? [String(x.values[next.id] ?? '')] : [])] })) }; } }

  const by = MEASURE.find((m) => m.word.test(q));
  // one of them by its name: "what does Ridge Road cost me", "how does Ridge Road stand"
  for (const l of s.lists.filter((x) => moneyOf(x).length >= 4 && x.fields.some((f) => /^stands? at$/i.test(f.name))).sort((a, b) => moneyOf(b).length - moneyOf(a).length)) {
    const names = l.rows.map((r) => ({ r, n: short(nameIn(l, r)).toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').trim() })).filter((x) => x.n.length > 4 && /[a-z]{3}/.test(x.n) && q.includes(` ${x.n} `)), r = names.length === 1 || new Set(names.map((x) => x.n)).size === 1 ? names[0]?.r : undefined; if (!r) continue;
    const f = by && col(l, ...by.col), at = l.fields.find((x) => /^stands? at$/i.test(x.name))!, next = l.fields.find((x) => x.name === 'Next'), n = short(nameIn(l, r)), price = col(l, /^all together$/i, /^price$/i), keep = col(l, /we (?:should )?keep/i, /stays? with us/i), cost = col(l, /^costs? until now/i), open = col(l, /^owes?\b/i, /^open$/i), stands = low(String(r.values[at.id] ?? '')), S = (x?: ListField) => (x ? $(v(l, r, x)) : '');
    if (!f && !/ (?:how|where|what|show|tell|who|status|stand|stands) /.test(q)) continue;
    const rest = [price && `The price is ${S(price)}`, cost && f !== cost && `it cost ${S(cost)} until now`, keep && f !== keep && `you should keep ${S(keep)}`].filter(Boolean) as string[], is = /^(?:on time|behind|finished|in work|late)$/i.test(stands) ? `is ${stands}` : /^waits/.test(stands) ? stands : `stands at "${stands}"`;
    const known = /^(?:on time|behind|finished|in work|late|not started|last things)$|^waits/i.test(stands), sums = moneyOf(l).slice(0, 4).map((x) => `${low(x.name)} ${S(x)}`);
    const say = !f && !known ? `${n}: ${sums.join(', ')}.` : f ? `${n}: ${by!.one(S(f)).replace(/^it cost you (.*)$/, `it cost you $1${/until now/i.test(f.name) ? ' until now' : /^repairs/i.test(f.name) ? ' in repairs' : ''}`)}. ${rest.length ? `${and(rest)}.` : ''}`.trim() : `${n} ${is}.${next && r.values[next.id] ? ` Next: ${low(String(r.values[next.id]))}.` : ''}${rest.length ? ` ${and(rest.slice(0, 1).concat(rest.slice(-1)))}.` : ''}${open && v(l, r, open) > 0 ? ` ${S(open)} is open.` : ''}`;
    return { topic: 'one', say, aloud: say, label: `Open ${n}`, path: `/lists/${l.id}`, focus: ['row', r.id], head: ['What', 'How much'], right: [1], rows: l.fields.filter((x) => x !== first(l) && x.type !== 'customer' && String(valueOf(l, r, x) ?? '') !== '').slice(0, 14).map((x) => ({ id: x.id, cells: [x.name, isMoney(l, x) ? S(x) : x.type === 'date' ? new Date(String(r.values[x.id])).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : String(valueOf(l, r, x))] })) };
  }

  if (!by) return undefined;
  // which one the most, or all of them side by side
  const noun = q.match(/ (?:which|what|whose|every|each|all|per|my|the|our) (?:one )?(?:of (?:my|our|the) )?(?:big )?([a-z]+)(?= )/g)?.map((x) => x.trim().split(' ').pop()!).find((w) => listOf(w, s)), where = / where (?:do|did|are) (?:i|we) | left to bill /.test(q), l = noun ? listOf(noun, s) : where ? listOf('project', s) ?? listOf('truck', s) ?? listOf('store', s) ?? listOf('team', s) : undefined, f = l && col(l, ...by.col); if (!l || !f) return undefined;
  const g = l.fields.find((x) => noun && x !== first(l) && stem(x.name) === stem(noun) && /^(?:customer|choice|text)$/.test(x.type));
  if (g && TOP.test(q)) { const by_ = new Map<string, number>(); for (const r of l.rows) { const k = g.type === 'customer' ? nameOf(s, String(r.values[g.id])) : String(r.values[g.id] ?? ''); if (k) by_.set(k, (by_.get(k) ?? 0) + v(l, r, f)); } const t = [...by_].sort((a, b) => b[1] - a[1]); if (t.length > 1 && t[0][1] !== t[t.length - 1][1]) { const say = `${t[0][0]}: ${by.one($(t[0][1]))}. Then ${t[1][0]}, ${$(t[1][1])}.`; return { topic: 'most', say, aloud: say, label: `Open ${low(l.many)}`, path: `/lists/${l.id}`, head: [g.name, f.name], right: [1], rows: t.slice(0, 12).map(([k, n]) => ({ id: k, cells: [k, $(n)] })) }; } }
  const o = l.rows.map((r) => ({ r, n: v(l, r, f) })).filter((x) => x.n || by.down).sort((a, b) => (by.down || (LOW.test(q) && !TOP.test(q)) ? a.n - b.n : b.n - a.n)); if (o.length < 2 || o[0].n === o[o.length - 1].n) return undefined;
  const all = o.reduce((n, x) => n + x.n, 0), name = (x: (typeof o)[number]) => whatOf(l, x.r), one = low(l.one), side = / (?:every|each|all|per) /.test(q) && !TOP.test(q) && !LOW.test(q), table = { head: [l.one, f.name], right: [1], rows: o.slice(0, 14).map((x) => ({ id: x.r.id, cells: [name(x), $(x.n)] })) }, end = { label: `Open ${low(l.many)}`, path: `/lists/${l.id}`, ...table };
  if (by.down) { const minus = o.filter((x) => x.n < 0), price = col(l, /^all together$/i, /^price$/i), part = price && v(l, o[0].r, price) ? Math.round((o[0].n / v(l, o[0].r, price)) * 100) : 0; const say = minus.length ? `${num(minus.length)} ${minus.length === 1 ? `${one} loses` : `${low(l.many)} lose`} money. ${name(o[0])} is the worst, ${$(-o[0].n)} under.` : `None of them loses money. The least stays at ${name(o[0])}: ${$(o[0].n)}${part ? `, ${part} percent` : ''}.`; return { topic: 'least', say, aloud: say, ...end }; }
  const what = /to spend/i.test(f.name) ? 'left to spend' : /to pay/i.test(f.name) ? 'still to pay' : by.all, when = /^repairs/i.test(f.name) ? ' in repairs' : /in 30 days/i.test(f.name) ? ' in 30 days' : /until now/i.test(f.name) ? ' until now' : ''; const got = /brought|came in/i.test(f.name) ? `it brought ${$(o[0].n)}` : by.one($(o[0].n)); const say = side || !noun ? `${$(all)} ${what}, all ${o.length} ${low(l.many)} together. The most at ${name(o[0])}: ${$(o[0].n)}.` : `${name(o[0])}: ${got}${when}. Then ${name(o[1])}, ${$(o[1].n)}.`; return { topic: 'most', say, aloud: say, ...end };
}
const nameOf = (s: State, id: string) => { const c = s.contacts.find((x) => x.id === id); return c ? c.companyId ? s.companies.find((x) => x.id === c.companyId)?.name ?? `${c.firstName} ${c.lastName}`.trim() : `${c.firstName} ${c.lastName}`.trim() : ''; };
/** A line by its name: a number says nothing, so what it is stands behind it. */
const whatOf = (l: OwnList, r: ListRow): string => { const a = nameIn(l, r), other = l.fields.filter((f) => f.type === 'text' && f !== first(l) && /^(?:what|what for|job|firm|shop|building|sub|maker)$/i.test(f.name)).map((f) => String(r.values[f.id] ?? '')).filter(Boolean); return /^[A-Z]{0,3}-?\d+$/.test(a.trim()) && other.length ? other.slice(0, 2).join(', ') : a; };
