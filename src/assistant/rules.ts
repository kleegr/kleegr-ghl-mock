/**
 * What fits his words, for any kind of thing: where it stands, whose it is, over and under, quiet since, which day, from which town, late, paid.
 * `which()` asks it (src/assistant/which.ts); what a kind knows about itself stands in kinds.ts. Words that are nobody's rule: undefined, then it's a name.
 */
import type { ID } from '@/types';
import { num } from './num';
import { day0, DAYS, readDay } from './time';
import type { Store } from './types';

export interface About<T> {
  one: string; many: string;
  /** Other words he has for them: 'cards|jobs|leads'. */ also?: string;
  /** Its customer. */ who?: (x: T, s: Store) => ID | undefined;
  money?: (x: T) => number;
  /** The day it's for: a visit's, a bill's last day. */ day?: (x: T) => string | undefined;
  made?: (x: T) => string | undefined;
  /** When something last happened on it. */ touched?: (x: T, s: Store) => string | undefined;
  /** Whose it is: ids of his people. */ by?: (x: T) => (ID | undefined)[];
  /** Where it stands and what it's marked with, as it's written on the screen: "Estimate is out", a tag. */ says?: (x: T, s: Store) => string[];
  /** Words he says for how it stands: { 'late|overdue': (x, s) => ... }. */ is?: Record<string, (x: T, s: Store) => boolean>;
}
const DAY = 864e5, low = (x: unknown) => String(x ?? '').toLowerCase().replace(/[\u2019\u2018]/g, "'").replace(/[\u201c\u201d"]/g, '').replace(/\s+/g, ' ').trim();
const flat = (x: string) => low(x).replace(/[^\p{L}\p{N}$%' ]/gu, ' ').replace(/\s+/g, ' ').trim(), esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SMALL = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|fifty|hundred|\\d+', count = (w: string) => (w === 'a' ? 1 : num(w) ?? 1);
const FILL = /\b(please|only|just|the|a|an|me|my|our|us|of|all|every(?:thing|body|one)?|each|whole|entire|any|anybody|anything|both|that|which|who|whoever|whose|are|is|was|were|be|do|does|have|has|had|i|we|it|its|them|those|these|for|to|on|at|in|from|with|by|ones?|things?|stuff|there|here|now|right|still|people|named|called|board|list|page|calendar|screen|and|or|than|day|stands?|standing|sits?|sitting|lies|under|over|not|yet|gets?|takes?|goes|go|got)\b/g;

/** `open`: what "all" means, `every`: those that are over too. */
export function rule<T extends { id: string }>(k: About<T>, words: string, open: T[], every: T[], s: Store, /** only when not one word is left over */ strict = false): T[] | undefined {
  let w = low(words).replace(/[.!?]+$/, ''); const own = [...new Set(k.says ? every.flatMap((x) => k.says!(x, s)) : [])].filter(Boolean).sort((a, b) => b.length - a.length);
  let list = every, filtered = false, closed = false; const keep = (f: (x: T) => boolean) => { list = list.filter(f); filtered = true; }, cut = (re: RegExp | string) => { w = w.replace(re, ' , ').replace(/\s+/g, ' ').trim(); };

  // how it stands, in the words that are written there: a step of the board, a label
  const said = own.filter((l) => { const f = flat(l); if (f.length < 2) return false; const re = new RegExp(`(^|[^\\p{L}\\p{N}])${esc(f)}(?=$|[^\\p{L}\\p{N}])`, 'iu'); if (!re.test(flat(w))) return false; w = flat(w).replace(re, ' , '); return true; });
  if (said.length) { closed = true; const f = said.map(flat); keep((x) => k.says!(x, s).some((y) => f.includes(flat(y)))); }
  // whose
  if (k.by) {
    if (/\b(nobody'?s?|no ?one'?s?|without (an? )?(owner|worker|name))\b/.test(w)) { keep((x) => !k.by!(x).some(Boolean)); cut(/\b(which |that )?(nobody'?s?|no ?one'?s?|without (an? )?(owner|worker|name))( has| does| took)?\b/); }
    else { const his = s.users.filter((u) => { const [f, ...r] = low(u.name).split(' '), me = u.isCurrentUser && /\b(mine|my own)\b/.test(w); return me || new RegExp(`\\b(${[low(u.name), f, ...(r.length ? [r.join(' ')] : [])].map(esc).join('|')})('s|s')?\\b`).test(w); }).filter((u) => { const f = low(u.name).split(' ')[0], full = low(u.name); return w.includes(full) || new RegExp(`\\b${esc(f)}'s\\b|\\b(with|of|by|to|has|does|for) ${esc(f)}\\b|\\b${esc(f)} (has|does)\\b`).test(w) || !s.contacts.some((p) => low(p.firstName) === f || low(p.lastName) === f); });
      if (his.length) { const ids = his.map((u) => u.id); keep((x) => k.by!(x).some((i) => i && ids.includes(i))); for (const u of his) { const [f, ...r] = low(u.name).split(' '); cut(new RegExp(`\\b(${[low(u.name), f, ...(r.length ? [r.join(' ')] : [])].map(esc).join('|')})('s|s')?\\b`, 'g')); } } }
  }
  // how much
  if (k.money) {
    const m = w.match(/\bbetween (.+?) and ([\w $,.]+?)(?=$| ,|,| in\b| from\b)/), over = !m && w.match(/\b(over|above|more than|bigger than|at least|from|starting at|higher than)\s+(\$?\s*[\d$][\w$,.]*(?: (?:thousand|hundred|grand|k|million|dollars))*|(?:(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|a|half|hundred|thousand|grand|million)[ -]?)+(?:dollars|bucks)?)/), below = !m && w.match(/\b(under|below|less than|smaller than|at most|up to|cheaper than|lower than)\s+(\$?\s*[\d$][\w$,.]*(?: (?:thousand|hundred|grand|k|million|dollars))*|(?:(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|a|half|hundred|thousand|grand|million)[ -]?)+(?:dollars|bucks)?)/);
    if (m && num(m[1]) !== undefined && num(m[2]) !== undefined) { const [a, b] = [num(m[1])!, num(m[2])!]; keep((x) => k.money!(x) >= a && k.money!(x) <= b); cut(m[0]); }
    if (over && num(over[2]) !== undefined && !(over[1] === 'from' && !/\d|thousand|hundred/.test(over[2]))) { const n = num(over[2])!, eq = /at least|from|starting/.test(over[1]); keep((x) => (eq ? k.money!(x) >= n : k.money!(x) > n)); cut(over[0]); }
    if (below && num(below[2]) !== undefined) { const n = num(below[2])!, eq = /at most|up to/.test(below[1]); keep((x) => (eq ? k.money!(x) <= n : k.money!(x) < n)); cut(below[0]); }
    if (/\b(no|without an?|zero) (price|amount|money|dollars)\b/.test(w)) { keep((x) => !k.money!(x)); cut(/\b(with )?(no|without an?|zero) (price|amount|money|dollars)( yet)?\b/); }
  }
  // quiet for how long
  const quiet = w.match(new RegExp(`\\b(?:not touched|nothing|quiet|no answer|stand(?:s|ing)?|wait(?:s|ing)?|older|not moved|didn'?t (?:move|hear|answer|write|come|buy)|haven'?t (?:moved|heard|been)|untouched|sit(?:s|ting)?)\\b[^,]*?\\b(${SMALL}|a) (day|week|month|year)s?\\b(?: (?:already|now|or more))?`)) ?? w.match(new RegExp(`\\bolder than (${SMALL}|a) (day|week|month|year)s?`));
  if (quiet) { const n = (quiet[1] === 'a' ? 1 : count(quiet[1])) * ({ day: 1, week: 7, month: 30, year: 365 } as Record<string, number>)[quiet[2]], at = k.touched ?? ((x: T) => k.made?.(x)); keep((x) => { const t = at(x, s); return !!t && Date.now() - +new Date(t) >= n * DAY; }); cut(quiet[0]); }
  // which day
  const on = k.day ?? k.made;
  if (on) {
    const today = +day0(new Date()), week = today - new Date().getDay() * DAY, now = new Date(), month = (n: number) => +new Date(now.getFullYear(), now.getMonth() + n, 1);
    const spans: [RegExp, () => [number, number]][] = [[/\b(for |from |on )?yesterday('s)?\b/, () => [today - DAY, today]], [/\bthe day after tomorrow\b/, () => [today + 2 * DAY, today + 3 * DAY]], [/\b(for |from |on )?tomorrow('s)?\b/, () => [+day0(new Date(today + 1.5 * DAY)), +day0(new Date(today + 2.5 * DAY))]], [/\b(for |from |on )?(today('s)?|tonight)\b/, () => [today, +day0(new Date(today + 1.5 * DAY))]],
      [/\b(from |of |for )?this week('s)?\b/, () => [week, week + 7 * DAY]], [/\b(from |of |for )?next week('s)?\b/, () => [week + 7 * DAY, week + 14 * DAY]], [/\b(from |of |for )?last week('s)?\b/, () => [week - 7 * DAY, week]], [/\b(from |of |for )?this month('s)?\b/, () => [month(0), month(1)]], [/\b(from |of |for )?next month('s)?\b/, () => [month(1), month(2)]], [/\b(from |of |for )?last month('s)?\b/, () => [month(-1), month(0)]]];
    for (const [re, f] of spans) if (re.test(w)) { const [a, b] = f(); keep((x) => { const t = on(x); return !!t && +new Date(t) >= a && +new Date(t) < b; }); cut(re); break; }
    const named = w.match(new RegExp(`\\b(before |until |till |after |since |from |on |for )?(?:the )?((?:next )?(?:${DAYS.join('|').toLowerCase()})|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.? \\d{1,2}(?:st|nd|rd|th)?|\\d{1,2}/\\d{1,2})(?:'s)?( on)?\\b`));
    if (named) { const d = readDay(named[2]); if (d) { let a = +d; const back = !k.day; if (back && a > Date.now()) a -= 7 * DAY; const b = +day0(new Date(a + 1.5 * DAY)), way = named[1]?.trim(); keep((x) => { const v = on(x), t = v ? +new Date(v) : 0; return !!v && (/before|until|till/.test(way ?? '') ? t < a : /after/.test(way ?? '') ? t >= b : /since|from/.test(way ?? '') && (named[3] || way === 'since') ? t >= a : t >= a && t < b); }); cut(named[0]); } }
  }
  // the customer behind it: a tag, a town, where he came from
  const persons = s.contacts, about = new Map<string, (p: Store['contacts'][number]) => boolean>();
  for (const p of persons) { for (const v of p.tags) about.set(flat(v), (q) => q.tags.some((t) => flat(t) === flat(v))); if (p.source && !about.has(flat(p.source))) about.set(flat(p.source), (q) => flat(q.source) === flat(p.source)); if (p.town) about.set(flat(p.town), (q) => flat(q.town ?? '') === flat(p.town!)); }
  const noun = new RegExp(`^(${[k.one, k.many, ...(k.also ?? '').split('|')].filter(Boolean).map((x) => esc(low(x))).join('|')})$`), states = Object.keys(k.is ?? {}).map((x) => new RegExp(`^(${x})$`));
  const facts: ((p: Store['contacts'][number]) => boolean)[] = [];
  for (const [v, f] of [...about].sort((x, y) => y[0].length - x[0].length)) {      // "New City" before "new"
    if (v.length < 3 || noun.test(v) || states.some((x) => x.test(v)) || !new RegExp(`\\b${esc(v)}\\b`).test(flat(w)) || persons.some((p) => v === low(p.lastName) || v === low(p.firstName))) continue;
    facts.push(f); w = flat(w.replace(/[,&;]/g, ' and ')).replace(new RegExp(`\\b((tag|label)(ged|ed)?|from|in|via|through)?\\s*${esc(v)}('s)?\\b`), ' , ');
  }
  if (facts.length) keep((x) => { const p = person(k, x, s); return !!p && facts.some((f) => f(p)); });
  for (const [re, test] of Object.entries(k.is ?? {}).sort((a, b) => b[0].length - a[0].length)) { const r = new RegExp(`\\b(${re})\\b`, 'i'); if (r.test(w)) { closed = true; keep((x) => test(x, s)); cut(r); } }
  if (!filtered) return undefined;
  // the same step on another board, a visit that's over: only when nothing of what's in front of him fits
  const here = list.filter((x) => open.includes(x)); let l = here.length || !closed ? here : list;
  const nouns = new RegExp(`\\b(${[k.one, k.many, ...(k.also ?? '').split('|')].filter(Boolean).map((x) => esc(low(x))).join('|')})\\b`, 'g'), left = flat(w.replace(nouns, ' ').replace(/'s\b/g, '').replace(FILL, ' ').replace(/,/g, ' ')); if (!left) return l; if (strict) return undefined;
  // a word is left over: it has to stand on them too ("the late ones from Weiss")
  const parts = left.split(' '); l = l.filter((x) => { const p = person(k, x, s), t = ` ${flat(`${Object.values(x as Record<string, unknown>).filter((v) => typeof v === 'string').join(' ')} ${p ? `${p.firstName} ${p.lastName}` : ''}`)} `; return parts.every((y) => t.includes(` ${y}`)); }); return l.length ? l : undefined;
}
const person = <T,>(k: About<T>, x: T, s: Store) => (k.who ? s.contacts.find((p) => p.id === k.who!(x, s)) : 'firstName' in (x as object) ? (x as unknown as Store['contacts'][number]) : undefined);
