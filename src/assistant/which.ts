/**
 * Which ones he means: one, some or all, in his own words. "Coleman", "Coleman and Katz", "everything in New call", "over fifty thousand",
 * "everybody from Monsey who owes me", "the three oldest", "all but Weiss", "tomorrow's", "Luis's", "them".
 * Every command that changes something asks here, so all of them understand the same words:
 *   const hit = which('deals', a.which, c); return many(hit, c, (o) => c.store().moveOpportunity(o.id, to.id), (n) => `${n} in ${to.name} now`);
 * A kind of thing more: `kind('coupons', {...})` in the module that owns it.
 */
import type { ID } from '@/types';
import { fullName, look } from './people';
import { num } from './num';
import { day0, DAYS, readDay } from './time';
import { Problem, type Ctx, type Done, type Store } from './types';

type Rec = { id: string };
export interface Kind<T extends Rec = Rec> {
  one: string; many: string;
  /** Other words he has for them: 'cards|jobs|leads'. */
  also?: string;
  /** What "all" means: the open ones, the coming ones. */
  all: (s: Store) => T[];
  /** Those too, when he names them or how they stand: the paid bills, the lost jobs. */
  every?: (s: Store) => T[];
  /** What stands on it. */
  name: (x: T, s: Store) => string;
  /** Its customer. */
  who?: (x: T, s: Store) => ID | undefined;
  money?: (x: T) => number;
  /** The day it's for: a visit's, a bill's last day. */
  day?: (x: T) => string | undefined;
  made?: (x: T) => string | undefined;
  /** When something last happened on it. */
  touched?: (x: T, s: Store) => string | undefined;
  /** Whose it is: ids of his people. */
  by?: (x: T) => (ID | undefined)[];
  /** Where it stands and what it's marked with, as it's written on the screen: "Estimate is out", "Paid", a tag. */
  says?: (x: T, s: Store) => string[];
  /** Words he says for how it stands: { 'late|overdue': (x, s) => ... }. The longest one goes first. */
  is?: Record<string, (x: T, s: Store) => boolean>;
  /** One customer has two of them and he named only the customer: this one goes first. */
  first?: (a: T, b: T) => number;
}
export interface Hits<T extends Rec = Rec> { kind: Kind<T>; list: T[]; /** nothing left out */ all: boolean; /** "all 23 jobs", "Coleman and Katz" */ how: string }

const DAY = 864e5, kinds = new Map<string, Kind<never>>();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const kind = <T extends Rec>(name: string, k: Kind<T>) => { kinds.set(name, k as any); };
/** What the last list was, for "them", "those two", "it". */
let last: { kind: string; ids: ID[] } | null = null;
export const remember = (k: string, ids: ID[]) => { last = { kind: k, ids }; };
export const forget = () => { last = null; };

const low = (x: unknown) => String(x ?? '').toLowerCase().replace(/[’‘]/g, "'").replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
const flat = (x: string) => low(x).replace(/[^\p{L}\p{N}$%' ]/gu, ' ').replace(/\s+/g, ' ').trim();
const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SMALL = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|fifty|hundred|\\d+';
const FILL = /\b(please|them|those|these|the|a|an|me|my|our|us|of|all|every(?:thing|body|one)?|each|whole|entire|any|anybody|anything|both|that|which|who|whoever|whose|are|is|was|were|be|do|does|have|has|had|i|we|it|its|for|to|on|at|in|from|with|by|ones?|things?|stuff|there|here|now|right|still|just|only|people|customers?|clients?|named|called|board|list|page|calendar|screen|and|or|than|day|stands?|standing|sits?|sitting|lies|under|over|not|yet|gets?|takes?|goes|go|got)\b/g;
const names = (l: string[]) => (l.length < 2 ? l[0] ?? '' : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);
const count = (w?: string) => (!w ? 1 : /^a? ?(couple|pair)/.test(w) ? 2 : num(w) ?? 1);

/** Finds them, or throws a Problem that says what isn't there. `none`: an empty answer is fine too. */
export function which<T extends Rec = Rec>(name: string, words: unknown, c: Ctx | Store, o: { none?: boolean } = {}): Hits<T> {
  const k = kinds.get(name) as unknown as Kind<T> | undefined; if (!k) throw new Error(`no kind ${name}`);
  const s: Store = 'store' in c && typeof c.store === 'function' ? c.store() : c as Store, open = k.all(s), every = k.every?.(s) ?? open;
  const give = (list: T[], all = false): Hits<T> => {
    if (!list.length && !o.none) throw new Problem(open.length ? `I don't see any of those ${k.many} in here.` : `There are no ${k.many} in here.`);
    if (list.length) remember(name, list.map((x) => x.id)); const whole = all || (list.length === open.length && list.length > 1);
    return { kind: k, list, all: whole, how: list.length > 3 ? `${whole ? 'all ' : ''}${list.length} ${k.many}` : names(list.map((x) => short(k, x, s))) };
  };
  if (Array.isArray(words)) { const l = words.map(String), byId = every.filter((x) => l.includes(x.id)); return byId.length === l.length ? give(byId) : which(name, l.join(' and '), c, o); }
  let w = low(words).replace(/[.!?]+$/, ''); const id = every.find((x) => x.id === String(words)); if (id) return give([id]);
  // "all but Weiss", "everything except the paid ones"
  const but = w.match(/^(.*?)[, ]*\b(?:except(?: for)?|but not|apart from|other than|just not|without the|but)\b\s+(.+)$/); if (but && !/^(nobody|nothing)/.test(but[2])) { const from = which<T>(name, but[1] || 'all', c, { none: true }).list, out = new Set(which<T>(name, but[2], c, { none: true }).list.map((x) => x.id)); return give(from.filter((x) => !out.has(x.id))); }
  if (/^(all of )?(them|those|these|it|that|this)( (one|ones|all|both|two|three|four|five))?( all)?$/.test(w) && last?.kind === name) { const l = last.ids.map((x) => every.find((y) => y.id === x)).filter(Boolean) as T[]; if (l.length) return give(l); }
  if (!w || /^(all|everything|everybody|everyone|every one|all of (them|it)|them all|the whole (board|list|lot|thing))$/.test(w)) { if (!w && open.length > 1) throw new Problem(`Which ${k.many}? One of them, or all?`); return give(open, true); }

  const text = (x: T) => { const p = person(k, x, s); return flat(`${k.name(x, s)} ${p ? `${fullName(p)}` : ''}`); };
  // the names first, whole: "Coleman and Katz" are two, "Heating and Air" is one
  const own = [...new Set(k.says ? every.flatMap((x) => k.says!(x, s)) : [])].filter(Boolean).sort((a, b) => b.length - a.length);
  const whole = every.filter((x) => flat(k.name(x, s)) === flat(w)); if (whole.length) return give(whole);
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
  // the first two, the biggest three, half of them
  let take: ((l: T[]) => T[]) | undefined; const pick = w.match(new RegExp(`\\b(?:(${SMALL}|couple of|few) )?(first|last|newest|latest|oldest|biggest|largest|highest|smallest|lowest|cheapest|top|next)(?: (${SMALL}))?\\b`)), some = w.match(new RegExp(`\\b(?:any |just |only )?(${SMALL}|a couple|a few) of (?:them|those|these|the)\\b|\\bany (${SMALL})\\b|^(?:the )?(${SMALL})(?= )`));
  if (/\bhalf\b/.test(w)) { take = (l) => l.slice(0, Math.ceil(l.length / 2)); cut(/\bhalf( of)?( (them|those|these|it))?\b/); }
  else if (pick) { const n = count(pick[1]?.replace('couple of', 'couple') ?? pick[3]), by = pick[2], t = (x: T) => +new Date((/next|first/.test(by) && k.day ? k.day(x) : k.made?.(x)) ?? k.day?.(x) ?? 0), m = (x: T) => k.money?.(x) ?? 0; take = (l) => (/biggest|largest|highest|top/.test(by) ? [...l].sort((a, b) => m(b) - m(a)) : /smallest|lowest|cheapest/.test(by) ? [...l].sort((a, b) => m(a) - m(b)) : /oldest|next/.test(by) ? [...l].sort((a, b) => t(a) - t(b)) : /newest|latest/.test(by) ? [...l].sort((a, b) => t(b) - t(a)) : by === 'last' ? [...l].reverse() : l).slice(0, n); cut(pick[0]); }
  else if (some) { const n = count(some[1]?.replace(/^a /, '') ?? some[2] ?? some[3]); take = (l) => l.slice(0, n); cut(some[0]); }

  const nouns = new RegExp(`\\b(${[k.one, k.many, ...(k.also ?? '').split('|')].filter(Boolean).map((x) => esc(low(x))).join('|')})\\b`, 'g'), everyWord = /\b(all|every\w*|each|whole|both|them|those|these|any\w*|whoever)\b/.test(low(words)), plural = new RegExp(`\\b${esc(low(k.many))}\\b`).test(low(words)) || (k.also ?? '').split('|').some((x) => /s$/.test(x) && new RegExp(`\\b${esc(x)}\\b`).test(low(words)));
  const left = w.split(/\s*(?:,|&|;|\band\b|\bor\b|\bplus\b|\balso\b)\s*/).map((x) => x.replace(nouns, ' ').replace(/'s\b/g, '').trim()).map((x) => ({ x, bare: flat(x.replace(FILL, ' ')) })).filter((y) => y.bare);
  if (left.length) {
    const near = list.filter((x) => open.includes(x)), from = filtered ? (near.length ? near : list) : every, got: T[] = [];
    for (const { x, bare } of left) {
      const parts = bare.split(' '), open1 = (l: T[]) => { const o1 = l.filter((y) => open.includes(y)); return o1.length ? o1 : l; };
      let hit = open1(from.filter((y) => { const t = ` ${text(y)} `; return parts.every((p) => t.includes(` ${p}`)); }));
      if (!hit.length) {      // said out loud: "Cline" is Klein
        const p = look(bare, persons); if (p.hit && !p.sure) { if (p.more.length) throw new Problem(`I see ${[p.hit, ...p.more].slice(0, 3).map(fullName).join(', and ')}. Which one?`); if (from.some((y) => k.who?.(y, s) === p.hit!.id || y.id === p.hit!.id)) throw new Problem(`I don't see ${title(x)}. Do you mean ${fullName(p.hit)}?`); }
        if (p.hit && p.sure) hit = open1(from.filter((y) => y.id === p.hit!.id || k.who?.(y, s) === p.hit!.id));
        if (!hit.length) throw new Problem(p.hit && p.sure ? `${fullName(p.hit)} has no ${k.one} here.` : `I don't see ${title(x)} ${filtered ? 'there' : `among the ${k.many}`}.`);
      }
      // he named a customer who has two of them, and didn't say "all"
      const of = new Set(hit.map((y) => k.who?.(y, s) ?? y.id)); if (hit.length > 1 && !everyWord && !plural && !filtered) { if (of.size === 1) hit = [[...hit].sort(k.first ?? ((a, b) => +new Date(k.made?.(b) ?? 0) - +new Date(k.made?.(a) ?? 0)))[0]]; else if (parts.length < 3 && k.one === 'customer') throw new Problem(`I see ${hit.slice(0, 3).map((y) => k.name(y, s)).join(', and ')}. Which one?`); }
      got.push(...hit.filter((y) => !got.includes(y)));
    }
    return give(take ? take(got) : got);
  }
  // the same step on another board, a visit that's over: only when nothing of what's in front of him fits
  const here = list.filter((x) => open.includes(x)); if (here.length || !closed) list = here;
  return give(take ? take(list) : list, !filtered && !take);
}
const person = <T extends Rec>(k: Kind<T>, x: T, s: Store) => (k.who ? s.contacts.find((p) => p.id === k.who!(x, s)) : 'firstName' in x ? (x as unknown as Store['contacts'][number]) : undefined);
const short = <T extends Rec>(k: Kind<T>, x: T, s: Store) => k.name(x, s);
const title = (x: string) => x.replace(/(^|[\s-])\p{L}/gu, (y) => y.toUpperCase());

/**
 * Does it to each of them and counts what really changed, out of the store. Nothing changed = a Problem, never "done".
 * `done(n, what)` says what's true now: n is how many it hit, what = "all 23 jobs" or the names.
 */
export async function many<T extends Rec>(h: Hits<T>, c: Ctx, deed: (x: T, i: number) => unknown, done: (what: string, n: number) => string, already = "They're like that already."): Promise<Done> {
  const seen = () => { const s = c.store(), m = new Map<string, T>(); for (const x of [...(h.kind.every?.(s) ?? []), ...h.kind.all(s)]) m.set(x.id, x); return m; }, before = seen(), did = new Set<string>();
  for (const [i, x] of h.list.entries()) if ((await deed(x, i)) === true) did.add(x.id);
  const after = seen(), hit = h.list.filter((x) => did.has(x.id) || after.get(x.id) !== before.get(x.id)), n = hit.length, all = h.list.length;
  if (!n) throw new Problem(all === 1 ? already.replace(/^They're/, "It's") : already);
  const what = n === all ? h.how : n > 3 ? `${n} of ${all} ${h.kind.many}` : names(hit.map((x) => short(h.kind, x, c.store())));
  return { did: `${done(what, n)}${n < all && n > 3 ? `, ${all - n} were like that already` : ''}`, ...(n === 1 && after.has(hit[0].id) ? { point: { id: hit[0].id } } : {}) };
}
/** Before something goes out to more than one, or more than one goes away: asked once, with the number. `args` is what runs when he says yes. */
export function sure<T extends Rec>(h: Hits<T>, given: unknown, line: (what: string, n: number) => string, again: { name: string; args: Record<string, unknown> }) {
  if (h.list.length < 2 || (String(given ?? '') && !/^(no|false|0)\b/i.test(String(given)))) return; throw new Problem(line(h.how, h.list.length), { name: again.name, args: { ...again.args, sure: 'yes' } });
}
/** "ten percent off", "+5%", "300 more", "half": what a price becomes. A plain amount: that's it now. */
export function price(was: number, words: unknown): number | undefined {
  const w = low(words); if (!w) return undefined; const p = w.match(/([-+]?\s*[\d.]+)\s*(%|percent)/) ?? (/(%|percent)/.test(w) ? [w, String(num(w.replace(/(%|percent).*/, '')) ?? '')] : null), down = /\b(off|less|down|lower|cheaper|discount|minus|take off)\b|^-/.test(w), up = /\b(up|more|higher|on top|add|plus|raise|increase|extra)\b|^\+/.test(w);
  if (p && p[1] !== '') { const n = Math.abs(Number(String(p[1]).replace(/\s/g, ''))); return Math.max(0, Math.round(was * (1 + (down || !up ? -n : n) / 100))); }
  if (/^(half|cut (it|them) in half)\b/.test(w) && !/million|thousand/.test(w)) return Math.round(was / 2); if (/\bdouble\b/.test(w)) return was * 2;
  const n = num(w.replace(/\b(off|less|down|lower|cheaper|discount|minus|up|more|higher|on top|add|plus|raise|increase|extra|by)\b/g, ' ').replace(/^[-+]/, '')); return n === undefined ? undefined : down ? Math.max(0, was - n) : up ? was + n : n;
}
