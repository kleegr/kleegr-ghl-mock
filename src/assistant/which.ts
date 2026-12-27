/**
 * Which ones he means. One tool takes one, some or all: "all", "Klein", "Klein; Weiss", "Luis's", "late", "over 5,000",
 * "the three biggest", "all but Klein", "these". Every kind of thing says once what it is (Kind), the rest is the same everywhere.
 */
import { RANGE, range } from '@/tools/range';
import { ahead, days } from '@/tools/which';
import { at as standing, parts, places, spot } from '@/tools/nth';
import { num } from './num';
import { single } from './mean';
import { meantAll } from './one';
import { Problem } from './types';

export interface Kind<T extends { id: string }> {
  /** His words for it: job, jobs. */ one: string; many: string;
  /** Everything one can mean by its name, */ pool: T[];
  /** and what "all" means: what stands on the screen now. */ shown: T[];
  /** What stands on it. */ name: (x: T) => string;
  /** Other words it can be found by: whose it is, who has it. */ also?: (x: T) => string;
  /** The person it belongs to: two of the same person is no question, the newest one is meant. */ whose?: (x: T) => string;
  /** "late", "over 5,000", "from Google": what fits, or undefined when these words are no rule. */ rule?: (words: string) => T[] | undefined;
  /** For "the biggest", */ size?: (x: T) => number;
  /** and for "the oldest", "the last three": when it came. */ came?: (x: T) => number;
  /** More of his words for it: 'invoice|invoices'. */ nouns?: string;
  /** One person has two of them and only he was named: this one goes first. Else the newest. */ first?: (a: T, b: T) => number;
  /** His own ones, for "my tasks". */ me?: T[];
  /** The way they stand on the page, from the first one he sees: for "the first two". */ row?: (l: T[]) => T[];
  /** Nothing fits: what he could say. */ hint?: string;
}
/** He named several and one of them isn't there: the others are done, and this one is said (work.ts). */
export const unseen: string[] = [];
/** "The first five", and only three stand there: that's said too. */
export const fewer: string[] = [];
/** What was meant last, by the word for it: "them", "those two", "it". */
const last = new Map<string, string[]>(); let fresh: string[] = [];
export const remember = (many: string, ids: string[]) => { last.set(many, ids); fresh = ids; };
export const forgetThem = () => { last.clear(); fresh = []; };
/** The ones from just now, whatever tool they came through (tools/which.ts asks here too). */
export const justNow = () => fresh;
const N: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, both: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const NTH = ['second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
/** "the third one", "number four", "row 2" said alone: 3, 4, 2. Nothing for "the first one" and "the last one", they have their own way */
export const nth = (said: string): number | undefined => { const m = said.toLowerCase().replace(/[.!,]/g, ' ').replace(/\b(the|one|line|row|card|job|entry|there|please|list)\b(?! \d)/g, ' ').replace(/\s+/g, ' ').trim().match(/^(?:(second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)|(?:number|row|line|no) (\d+|two|three|four|five|six|seven|eight|nine|ten))$/); return m ? (m[1] ? NTH.indexOf(m[1]) + 2 : /^\d/.test(m[2]) ? Number(m[2]) || undefined : N[m[2]]) : undefined; };
const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), plain = (w: string) => ` ${w.toLowerCase().replace(/[’`]/g, "'").replace(/[?!"]/g, ' ').replace(/\s+/g, ' ').trim()} `;
/** How far two words are from being the same one: "Kline" is Klein. */
const near = (a: string, b: string) => { if (a[0] !== b[0] || Math.abs(a.length - b.length) > 1 || a.length < 4) return false; const row = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let was = row[0]; row[0] = i; for (let j = 1; j <= b.length; j++) { const up = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, was + (a[i - 1] === b[j - 1] ? 0 : 1)); was = up; } } return row[b.length] <= (a.length > 6 ? 2 : 1) || [...a].sort().join('') === [...b].sort().join(''); };

/** The things he means. Never an empty list: then it's a Problem, with what he could say. */
export function which<T extends { id: string }>(k: Kind<T>, said: unknown): T[] {
  const known = meantAll(k.pool); if (known) return known;      // found already, at the one place all tools go through (tools/many.ts)
  got = false; const l = some(k, String(said ?? '')); if (l.length) { remember(k.many, l.map((x) => x.id)); return l; } const w = String(said ?? '').trim();
  throw new Problem(!w ? `Which ${k.one}?` : got && k.pool.length ? `Right now there's no ${k.one} like that, all ${k.pool.length} ${k.many} looked at.` : /^\W*(all|every\w*|them|these|those)\W*$/i.test(w) ? `There are no ${k.many} here.` : k.size && k.pool.length && /\b(over|under|above|below|more than|less than|at least)\b[ $]*[\d,.]+/i.test(w) ? `None of the ${k.pool.length} ${k.many} is ${w.match(/\b(over|under|above|below|more than|less than|at least)\b[ $]*[\d,.]+ ?k?/i)![0].trim()}.` : `I don't see ${/\b(all|every\w*)\b/i.test(w) ? 'any like that' : `"${w}"`} in the ${k.many}.${k.hint ? ` ${k.hint}` : ''}`);
}
/** The same, but nothing is a good answer too. */
export function some<T extends { id: string }>(k: Kind<T>, said: string): T[] { const l = found(k, said); if (l.length > 1 && single(said)) throw new Problem(`Which one? There's ${l.slice(0, 3).map((x) => k.name(x)).join('; ')}${l.length > 3 ? ` and ${l.length - 3} more` : ''}.`); return l; }
function found<T extends { id: string }>(k: Kind<T>, said: string): T[] {
  let w = plain(said); if (!w.trim()) return [];
  if (/^ (them|those|these|it|that one|this one|the same( ones?)?)( (two|three|four|five|ones?))? $/.test(w)) { const was = (k.pool.some((x) => fresh.includes(x.id)) ? fresh : last.get(k.many) ?? []).map((id) => k.pool.find((x) => x.id === id)).filter((x): x is T => !!x); if (was.length) return was; }
  // "the last one and the first two", "the first two and Klein": every part by itself, and what isn't there is said
  const nouns = [k.one, k.many, ...(k.nouns ?? '').split('|').filter((x) => /^[\w -]+$/.test(x))], own = k.pool.some((x) => plain(k.name(x)) === w), text = String(said).trim(), l0 = own ? undefined : parts(text, nouns, (x) => k.pool.some((y) => plain(`${k.name(y)} ${k.also?.(y) ?? ''}`).includes(plain(x).trim())));
  if (l0) { const no: string[] = [], hit = l0.flatMap((x) => { const at = spot(x, nouns); if (at) { const l = spotted(k, at); if (!l.length) no.push(x); return l; } let l: T[] = []; try { l = some(k, x); } catch (e) { if (!(e instanceof Problem) || /Which one/.test(e.say)) throw e; } if (!l.length) no.push(x); return l; }); if (hit.length) { no.forEach((x) => { if (!unseen.includes(x)) unseen.push(x); }); return uniq(hit); } if (l0.some((x) => !spot(x, nouns))) throw new Problem(`I don't see "${no.join('" or "')}" in the ${k.many}.${k.hint ? ` ${k.hint}` : ''}`); }
  const one0 = !own && k.row ? spot(text, nouns) : undefined; if (one0 && (one0.n > 1 || one0.at[0] >= 0) && !/came|new/.test(w)) { const l = spotted(k, one0); if (l.length) return l; }
  // "half of them", "half of the late ones": what stands behind it has to be a kind of them, every word. "Half of them want to cancel anyway" is something he tells
  const half = w.match(/^ (?:(?:just|only|about|like|the (?:first|other)|the) )?half(?: (?:of )?(.+?))? $/); if (half) { const x = (half[1] ?? 'them').trim(), l = /^(them|those|these|it)( all)?$/.test(x) ? k.shown : some(k, x); return l.slice(0, Math.ceil(l.length / 2)); }
  const spots = places(w, [k.one, k.many, ...(k.nouns ?? '').split('|').filter((x) => /^[\w -]+$/.test(x))], /appointment|visit|event/.test(k.one)); if (spots && !k.pool.some((x) => plain(k.name(x)) === w)) { const l = standing(k.shown.length ? k.shown : k.pool, spots, fresh); if (l.length) return [...new Set(l)]; }
  const exact = w.trim().length > 3 ? k.pool.filter((x) => plain(k.name(x)) === w) : []; if (exact.length === 1) return exact; // its own name, word for word, before any rule
  // all but these
  const but = w.match(/^(.*?)[\s,]+(?:except(?: for)?|but(?: not)?|besides|other than|apart from|only not|just not) (.+)$/); if (but) { const no = new Set(some(k, but[2]).map((x) => x.id)); if (!no.size) throw new Problem(`I don't see "${but[2].trim()}" in the ${k.many}. Which one should stay out?`); return some(k, but[1].trim() || 'all').filter((x) => !no.has(x.id)); }
  if (/;/.test(w)) return uniq(w.split(';').filter((x) => x.trim()).reduce<{ l: T[]; no: string[] }[]>((all, x) => { let l: T[] = []; try { l = some(k, x); } catch (e) { if (!(e instanceof Problem) || /Which one/.test(e.say)) throw e; } all.push({ l, no: l.length ? [] : [x.trim()] }); return all; }, []).flatMap((x, _i, all) => { if (all.every((y) => !y.l.length)) throw new Problem(`I don't see "${all.map((y) => y.no[0]).join('" or "')}" in the ${k.many}.${k.hint ? ` ${k.hint}` : ''}`); x.no.forEach((n) => { if (!unseen.includes(n)) unseen.push(n); }); return x.l; }));
  w = plain(w.replace(/^ (please|just|only|now) /, ' '));
  const mine = `(?:${esc(k.many.toLowerCase())}|${esc(k.one.toLowerCase())}|${k.nouns ? `${k.nouns}|` : ''}cards?|jobs?|deals?|orders?|leads?|opportunit(?:y|ies)|ones?|things?|of them|of these|of those|them|it)`, every = /\b(all|every(thing|body|one)?|each|the whole|both|any)\b/.test(w), many = every || new RegExp(`\\b(${esc(k.many.toLowerCase())}|cards|jobs|deals|orders|ones|these|those|them)\\b`).test(w);
  const rest = plain(w.replace(new RegExp(`\\b(all|every(thing|body|one)?|each|the whole|whole|entire|of|the|my|his|her|our|their|these|those|this|here|there|that|are|is|stand|stands|shown|on the (screen|board|list|page)|board|list|page|lot|${mine})\\b`, 'g'), ' '));
  if (!rest.replace(/[^\p{L}\p{N}]/gu, '')) return k.me?.length && new RegExp(`\\bmy (own |open )?(${esc(k.many.toLowerCase())}|${esc(k.one.toLowerCase())}|ones)\\b`).test(w) ? k.me : every || many ? k.shown : [];
  // the three biggest, the last two from Google
  const top = w.match(/ (?:the )?(?:(\d+|a|one|two|three|four|five|six|seven|eight|nine|ten) )?(biggest|largest|highest|most expensive|smallest|cheapest|lowest|oldest|longest|newest|latest|last|first|top)(?: (\d+|two|three|four|five|six|seven|eight|nine|ten))?(?= |$)(?! (week|month|year|day|quarter|night|time))(.*)$/);
  if (top) {
    const small = /small|cheap|low/.test(top[2]), old = /old|long|first/.test(top[2]), by = /old|long|new|late|last|first/.test(top[2]) ? k.came : k.size ?? k.came, n = num(top[1] ?? top[3] ?? '') ?? N[top[1] ?? top[3] ?? ''] ?? (/\b(ones|cards)\b/.test(w) || w.includes(` ${k.many.toLowerCase()} `) ? 3 : 1), more = `${w.slice(0, top.index)} ${top[5] ?? ''}`.trim();
    const from = more && plain(more).replace(new RegExp(`\\b(${mine}|the|of|all|please)\\b`, 'g'), '').trim() ? some(k, more) : k.shown; if (by && from.length) return [...from].sort((a, b) => (by(b) - by(a)) * (small || old ? -1 : 1)).slice(0, n);
    if (from.length && /first|last|top/.test(top[2])) return /last/.test(top[2]) ? from.slice(-n) : from.slice(0, n); /* a list without days or sizes: the way it stands there */
  }
  const rule = k.rule?.(w.trim()); if (rule?.length) return rule;
  // the third one, number four: counted down the page, the way it stands there
  const at = nth(rest); if (at) { if (k.shown[at - 1]) return [k.shown[at - 1]]; throw new Problem(`There ${k.shown.length === 1 ? 'is only one' : `are only ${k.shown.length}`} there.`); }
  const named = find(k, rest.trim(), every) ?? find(k, w.trim(), every); if (named) return named; if (rule) return rule;
  for (const from of [w, rest]) { const parts = from.split(/ and |,/).map((x) => x.trim()).filter(Boolean); if (parts.length > 1) { const all = parts.map((x) => some(k, x)); if (all.every((x) => x.length)) return uniq(all.flat()); } }
  return [];
}
/** The ones at these places, the way he sees them. Fewer than he said: he hears how many there are. */
function spotted<T extends { id: string }>(k: Kind<T>, at: { at: number[]; of?: string; n: number }): T[] {
  const from = at.of ? some(k, at.of) : k.shown.length ? k.shown : k.pool, l = uniq(standing(k.row ? k.row(from) : from, at.at, k.row ? [] : fresh, !!k.row)); if (l.length && l.length < at.n) { const x = `There ${from.length === 1 ? 'is' : 'are'} only ${counted(from.length, k)}${at.of ? ` ${at.of}` : ''} there`; if (!fewer.includes(x)) fewer.push(x); } return l;
}
const uniq = <T extends { id: string }>(l: T[]) => [...new Map(l.map((x) => [x.id, x])).values()];

function find<T extends { id: string }>(k: Kind<T>, said: string, all: boolean): T[] | undefined {
  const w = said.replace(/'s\b/g, '').replace(/^(the|a|my) /, '').trim(); if (w.length < 2) return undefined; const text = (x: T) => plain(`${k.name(x)} ${k.also?.(x) ?? ''}`), words = w.split(' ').filter((x) => x.length > 1 && !/^(from|for|with|about|and|who|which|has|have|at|to|in|on|by)$/.test(x));
  for (const l of [k.shown, k.pool]) {
    const same = l.filter((x) => plain(k.name(x)).trim() === w), has = same.length ? same : l.filter((x) => plain(k.name(x)).includes(w)), hits = has.length ? has : words.length ? l.filter((x) => { const t = text(x); return words.every((y) => t.includes(y)); }) : [], close = hits.length || !words.length ? hits : l.filter((x) => { const t = text(x).split(/[^\p{L}\p{N}]+/u); return words.every((y) => t.some((z) => z === y || near(y, z))); });
    if (!close.length) continue; if (close.length === 1 || all) return close;
    if (k.whose && new Set(close.map(k.whose)).size === 1) return k.first ? [[...close].sort(k.first)[0]] : k.came ? [[...close].sort((a, b) => k.came!(b) - k.came!(a))[0]] : [close[0]];
    if (new Set(close.map(k.name)).size === 1) return [close[0]];
    throw new Problem(`I see ${close.slice(0, 3).map(k.name).join(', and ')}. Which one, or all ${close.length}?`);
  }
  return undefined;
}
/** "Klein, Weiss, Katz and 9 more", for the ear. */
export const names = (l: string[], n = 3) => (l.length > n + 1 ? `${l.slice(0, n).join(', ')} and ${l.length - n} more` : l.join(', '));
/** "21 jobs", "1 job". */
export const counted = (n: number, k: { one: string; many: string }) => `${n} ${n === 1 ? k.one : k.many}`;
/** One after the other, so that one sees it happen, and the whole of it never longer than about two and a half seconds, also where drawing is slow: then a few go at once. */
export async function each<T>(l: T[], f: (x: T, i: number) => void, most = 2400) { const gap = l.length > 1 ? Math.min(170, most / l.length) : 0, from = Date.now(); for (let i = 0; i < l.length;) { do f(l[i], i++); while (i < l.length && Date.now() - from > i * gap); if (i < l.length) await new Promise((r) => setTimeout(r, Math.max(16, i * gap - (Date.now() - from)))); } }
/** "500 more", "10% off", "double it", "5,000": the new amount out of the old one. */
export function amountTo(old: number, said: string): number | undefined {
  const w = said.toLowerCase(), at = num(w.replace(/%|percent/g, '')), n = at === undefined ? at : Math.abs(at), down = /\b(off|less|down|lower|minus|cheaper|discount|take|subtract)\b|^\s*-/.test(w), up = /\b(more|up|raise|higher|plus|add|extra|on top)\b|^\s*\+/.test(w);
  if (/\b(double|twice)\b/.test(w)) return old * 2; if (/\b(half|halve)\b/.test(w) && !/million|thousand/.test(w)) return Math.round(old / 2); if (n === undefined) return undefined;
  if (/%|percent/.test(w)) return Math.round(old * (1 + (down ? -Math.abs(n) : n) / 100)); return Math.max(0, down ? old - Math.abs(n) : up ? old + n : n);
}

/** One thing he can say about them, and what fits it. */
export type Rule<T> = [says: RegExp, fits: (m: RegExpMatchArray) => ((x: T) => boolean) | undefined];
const FLUFF = /^(all|every\w*|the|a|an|my|our|his|her|their|of|for|with|that|which|who|whose|whoever|whatever|whichever|somebody|anybody|anything|is|are|was|were|has|have|had|and|or|one|ones|them|it|these|those|this|still|just|only|please|from|to|in|on|at|by|about|due|not|yet|now|there|here|what|when|not|be|been|got|get|me|us|i|we|s)$/;
/** Everything he said about them has to fit. `usual`: what he means when he says nothing about it (only the open ones). Words nobody made anything of have to stand on them. */
/** Every word of his was understood, there's just nothing like it. */
let got = false;
export function ruled<T>(l: T[], words: string, rules: Rule<T>[], text: (x: T) => string, usual?: { fits: (x: T) => boolean; not: RegExp }, fluff = /^$/): T[] | undefined {
  let left = ` ${words.toLowerCase()} `; const all: ((x: T) => boolean)[] = []; for (const [r, f] of rules) { const m = left.match(r), fits = m && f(m); if (m && fits) { all.push(fits); left = left.replace(m[0], ' '); } }
  if (!all.length) return undefined; if (usual && !usual.not.test(words.toLowerCase())) all.push(usual.fits); const hit = l.filter((x) => all.every((f) => f(x))), more = left.replace(/[^\p{L}\p{N}' ]/gu, ' ').split(/\s+/).map((x) => x.replace(/'s?$/, '')).filter((x) => x && !FLUFF.test(x) && !fluff.test(x)); if (!more.length) { got = true; return hit; }
  const both = hit.filter((x) => { const t = text(x).toLowerCase(); return more.every((w) => t.includes(w)); }); return both.length ? both : undefined;
}
const DAY = 864e5, dawn = (t = Date.now()) => new Date(t).setHours(0, 0, 0, 0), WEEK = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const IN_MONTH = /\b(?:from|of|in|during|last|next|this) (january|february|march|april|may|june|july|august|september|october|november|december)\b(?! \d)/;
/** "Today", "this week", "on Monday", "last month", "older than 30 days": from when to when. Weeks begin on Sunday. */
export function span(w: string): [number, number, string] | undefined {
  const d0 = dawn(), week = dawn(d0 - new Date(d0).getDay() * DAY), n = (x?: string) => (!x ? 1 : num(x) ?? 1), D = new Date(d0), first = (m: number) => +new Date(D.getFullYear(), D.getMonth() + m, 1); let m: RegExpMatchArray | null;
  const far = range(w); if (far) return [far.from, far.to, w.match(far.words)?.[0] ?? w]; const mon = w.match(IN_MONTH); if (mon) { const y = days(`in ${mon[1]}`)!, z = /last/.test(mon[0]) ? undefined : ahead(y, w), at = z && z.from - Date.now() < 60 * DAY ? z : y; return [at.from, at.to, mon[0]]; }
  if ((m = w.match(/\btoday\b/))) return [d0, d0 + DAY, m[0]]; if ((m = w.match(/\btomorrow\b/))) return [d0 + DAY, dawn(d0 + 1.5 * DAY) + DAY, m[0]]; if ((m = w.match(/\byesterday\b/))) return [dawn(d0 - DAY / 2), d0, m[0]];
  if ((m = w.match(/\b(this|next|last) (week|month|year)\b/))) { const k = m[1] === 'next' ? 1 : m[1] === 'last' ? -1 : 0; return m[2] === 'week' ? [dawn(week + k * 7 * DAY + 36e5 * 3), dawn(week + (k + 1) * 7 * DAY + 36e5 * 3), m[0]] : m[2] === 'month' ? [first(k), first(k + 1), m[0]] : [+new Date(D.getFullYear() + k, 0, 1), +new Date(D.getFullYear() + k + 1, 0, 1), m[0]]; }
  if ((m = w.match(/\b(?:the )?(?:last|past) (\w+) (day|week|month)s?\b/))) return [d0 - n(m[1]) * ({ day: 1, week: 7, month: 30 } as Record<string, number>)[m[2]] * DAY, Date.now() + DAY, m[0]];
  if ((m = w.match(/\b(?:older|longer|more) than (?:a |an )?(\w+ )?(day|week|month|year)s?\b/))) return [0, Date.now() - n(m[1]?.trim()) * ({ day: 1, week: 7, month: 30, year: 365 } as Record<string, number>)[m[2]] * DAY, m[0]];
  if ((m = w.match(/\b(?:on |for )?(next )?(sun|mon|tues?|wed|wednes|thu|thurs|fri|satur|sat)(?:day)?s?\b/))) { const i = WEEK.indexOf(m[2].slice(0, 3)); if (i < 0) return undefined; const at = dawn(d0 + (((i - D.getDay() + 7) % 7) + (m[1] && i - D.getDay() > 0 ? 7 : 0)) * DAY + 36e5 * 3); return [at, at + DAY, m[0]]; }
  return undefined;
}
/** The rule for a day of theirs. */
export const byDay = <T>(of: (x: T) => string | undefined, words = ''): Rule<T> => [new RegExp(`${words}(?:${RANGE.source}|${IN_MONTH.source}|\\b(?:today|tomorrow|yesterday|(?:this|next|last) (?:week|month|year)|(?:the )?(?:last|past) \\w+ (?:day|week|month)s?|(?:older|longer|more) than (?:an? )?(?:\\w+ )?(?:day|week|month|year)s?|(?:next )?(?:sun|mon|tues?|wednes|thurs|fri|satur)day)s?\\b)`), (m) => { const s = span(m[0]); return s && ((x) => { const v = of(x), t = v ? +new Date(v) : NaN; return t >= s[0] && t < s[1]; }); }];
/** The rule for one of his people: "Rivky's", "the ones Moshe has", "mine", "nobody's". */
export const byUser = <T>(users: { id: string; name: string; isCurrentUser?: boolean }[], of: (x: T) => string | undefined): Rule<T>[] => [
  [/\b(nobody|no one|noone)('s)?( has)?\b|\bwithout (a person|an? owner|somebody|anybody)\b|\bunassigned\b/, () => (x) => !of(x) || !users.some((u) => u.id === of(x))], [/\b(mine|my own|i have)\b/, () => { const me = users.find((u) => u.isCurrentUser); return me && ((x) => of(x) === me.id); }],
  ...users.map((u): Rule<T> => [new RegExp(`(?<![\\p{L}])(?:${esc(u.name.toLowerCase())}|${esc(u.name.split(' ')[0].toLowerCase())})(?:'s|s')?(?: (?:has|have|does|have to do|has to do))?(?![\\p{L}])`, 'u'), () => (x) => of(x) === u.id]),
];
/** The day he means for a thing that has one: "next week" keeps its weekday, "two days later" goes on from where it is. Never on Saturday. */
export function dayFor(said: string, day: (w: string) => Date | undefined, work: (n: number, from?: number) => number, end: (t: number) => number): ((old?: string) => string) | undefined {
  const w = said.toLowerCase().trim(); if (!w) return undefined; const fit = (t: number) => new Date(end(work(0, t))).toISOString(), m = w.match(/\b(\d+|a|an|one|two|three|four|five|six|seven|ten) (day|week|month)s?\b/), back = /\b(earlier|sooner|before|back)\b/.test(w);
  if (m && /\b(later|more|earlier|sooner|back|push|on|further|extra)\b/.test(w)) { const n = (num(m[1]) ?? 1) * ({ day: 1, week: 7, month: 30 } as Record<string, number>)[m[2]] * (back ? -1 : 1); return (old) => fit(+new Date(old ?? Date.now()) + n * DAY); }
  if (/^(to |in |into )?next week$/.test(w)) { const [from] = span('next week')!; return (old) => { const i = old ? new Date(old).getDay() : 1; return fit(from + (i === 6 ? 1 : i) * DAY + 36e5 * 12); }; }
  if (m && /\bin\b/.test(w)) { const n = (num(m[1]) ?? 1) * ({ day: 1, week: 7, month: 30 } as Record<string, number>)[m[2]]; return () => fit(Date.now() + n * DAY); }
  const d = day(w); return d && (() => fit(+d));
}
