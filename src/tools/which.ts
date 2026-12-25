/** One, some or all: "the three late ones", "everybody from Monsey", "all but Weiss", "the ones over ten thousand", "the last two", "them". */
import { bare, fullName, look } from '@/assistant/people';
import { forgetThem as forgetTheirs, justNow, remember as told, some } from '@/assistant/which';
import { of as theirs } from '@/assistant/kinds';
import { num } from '@/assistant/num';
import { Problem, type Ctx } from '@/assistant/types';
import { readTime } from '@/assistant/time';
import type { Row, Thing } from './types';

/** The other things, for "everybody with a visit today". Set by things/index.ts: the two know each other. */
let things_: (key: string) => Thing | undefined = () => undefined;
export const know = (f: (key: string) => Thing | undefined) => { things_ = f; };

const DAY = 864e5, WORDS = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty', N = `(\\d{1,3}|${WORDS}|a couple(?: of)?|a few)`;
const count = (w: string) => (/couple/.test(w) ? 2 : /few/.test(w) ? 3 : num(w) ?? 1);
/** What was meant last, by kind: "them", "those", "the same ones". */
export const last = { key: '', ids: {} as Record<string, string[]> };
export const remember = (t: Thing, rows: Row[]) => { last.key = t.key; last.ids[t.key] = rows.map((r) => r.id); told(t.key, last.ids[t.key]); };
/** Somebody else stands here now. */
export const forgetThem = () => { last.key = ''; last.ids = {}; forgetTheirs(); };
/** Lane 2's words for the same things (assistant/kinds.ts): asked when mine don't get it. */
const THEIRS: Record<string, string> = { person: 'customers', talk: 'talks', meeting: 'appointments', bill: 'bills', estimate: 'estimates', paper: 'papers', price: 'prices', rule: 'rules', visit: 'visits', review: 'reviews', task: 'tasks', ticket: 'tickets' };
export const called = (t: Thing, n: number, c: Ctx) => { const x = n === 1 ? t.one : t.many; return typeof x === 'function' ? x(c) : x; };

const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), WEEK = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
/** A stretch of days out of his words: from, until. */
export function days(w: string): { from: number; to: number; words: RegExp } | undefined {
  const t = startOf(new Date()), d = new Date().getDay(), r = (words: RegExp, a: number, b: number) => ({ words, from: t + a * DAY, to: t + b * DAY });
  if (/\btoday (and|or) tomorrow\b/.test(w)) return r(/(for |on )?today (and|or) tomorrow('s)?/, 0, 2);
  if (/\bthe day after tomorrow\b/.test(w)) return r(/the day after tomorrow/, 2, 3); if (/\btomorrow\b/.test(w)) return r(/(for |on )?tomorrow/, 1, 2); if (/\byesterday\b/.test(w)) return r(/(from |of )?yesterday/, -1, 0); if (/\b(today|tonight|this morning)\b/.test(w)) return r(/(for |from |of )?(today|tonight|this morning)('s)?/, 0, 1);
  if (/\bthe (whole |entire |full )?week\b/.test(w) && !/\b(last|next) week\b/.test(w)) return r(/the (whole |entire |full )?week/, 0, 7 - d);
  if (/\bnext week\b/.test(w)) return r(/(for |of )?next week/, 7 - d, 14 - d); if (/\blast week\b/.test(w)) return r(/(from |of )?last week/, -7 - d, -d); if (/\bthis week\b/.test(w)) return r(/(for |from |of )?this week/, -d, 7 - d);
  const now = new Date(), m = (k: number) => new Date(now.getFullYear(), now.getMonth() + k, 1).getTime(); if (/\b(this|last|next) month\b/.test(w)) { const k = /last month/.test(w) ? -1 : /next month/.test(w) ? 1 : 0; return { words: /(for |from |of )?(this|last|next) month/, from: m(k), to: m(k + 1) }; }
  if (/\b(this|last) year\b/.test(w)) { const y = now.getFullYear() - (/last year/.test(w) ? 1 : 0); return { words: /(for |from |of )?(this|last) year/, from: new Date(y, 0, 1).getTime(), to: new Date(y + 1, 0, 1).getTime() }; }
  const i = WEEK.findIndex((x) => new RegExp(`\\b${x}s?\\b`).test(w)); if (i >= 0) { const back = new RegExp(`\\blast ${WEEK[i]}`).test(w), n = back ? -(((d - i + 6) % 7) + 1) : (i - d + 7) % 7 || (/next/.test(w) ? 7 : 0); return r(new RegExp(`(on |for |from |of )?(this |next |last )?${WEEK[i]}('?s)?`), n, n + 1); }
  return undefined;
}
const GLUE = /\b(the|a|an|my|our|his|her|their|your|me|us|of|in|on|at|from|for|with|by|to|and|or|that|which|who|whose|is|are|was|were|has|have|had|ones?|thing|things|stuff|please|just|only|also|now|still|there|here|this|these|right|over there|sitting|standing|s|it|i|we|you|he|she|they|all|every(?:thing|body|one)?|each|any(?:thing|body|one)?|somebody|both|entire|whole|bunch|lot|list|board|page|screen|column|step|stage|new|already|yet|came|come|comes|coming|got|gets?|did|does|do|goes|go|going|any more|anymore|what|whats|what's|that's|whoever|whatever|whichever|about|regarding|no matter|whole|days?|today|time|times|put|stand|stands|look|looks|say|says|called|named|made|created|i'm|i've)\b/g;
const N1 = `(?:${N}|an?)`;
const flat = (s: string) => s.toLowerCase().replace(/[\u2019`]/g, "'").replace(/[^\p{L}\p{N}$.,'% -]/gu, ' ').replace(/\s+/g, ' ').trim();
/** Without commas and the like: "missed call text back" is "Missed call, text back". */
export const bald = (s: string) => flat(s).replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
const plainRow = (t: Thing, r: Row, c: Ctx) => { const s = c.store(), p = t.who?.(r, c), k = p ? s.contacts.find((x) => x.id === p) : undefined; return ` ${flat(`${t.title(r, c)} ${t.text?.(r, c) ?? ''} ${k ? `${fullName(k)} ${k.town ?? ''} ${t.key === 'person' ? '' : `${k.source} ${k.tags.join(' ')}`}` : ''}`).replace(/[-,.]+/g, ' ').replace(/\s+/g, ' ')} `; };
/** "closets" finds the closet, "parties" the party. */
const stands = (text: string, word: string) => text.includes(` ${word}`) || (word.length > 3 && /s$/.test(word) && (text.includes(` ${word.slice(0, -1)}`) || (/(ie|e)s$/.test(word) && text.includes(` ${word.replace(/ies$/, 'y').replace(/es$/, '')}`))));

/** Does he mean more than one plain name? "all", "the late ones", "Coleman and Katz", "the biggest one", "them". */
const SET = new RegExp(`\\b(all|every\\w*|each|both|them|those|these|ones|others?|rest|anybody|anyone|but|except|besides|first|last|top|newest|oldest|latest|biggest|largest|smallest|cheapest|highest|lowest|most|same|mine|${N.slice(1, -1).replace('\\d{1,3}|', '')}|\\d{1,2})\\b|^(?:from|in|with|without|over|under|above|below|between|older|tagged|on|who|whoever|whatever|whose|which|where|that|no)\\b|;|,|\\s(?:and|&|or|plus)\\s`, 'i');
export function several(t: Thing, words: string, c: Ctx): boolean {
  if (/;/.test(words)) return true;
  const w = flat(words); if (!w || /^(mr|mrs)\.? and (mr|mrs)\b/.test(w) || /^\D{0,5}\d{3,}$/.test(w)) return false; const l = [...t.rows(c), ...(t.more?.(c) ?? [])];
  if (l.some((r) => bald(t.title(r, c)) === bald(w)) || (t.who && c.store().contacts.some((p) => flat(fullName(p)) === w))) return false; if (SET.test(w)) return true; if (t.worker && /^[\p{L} -]+'s$/u.test(w) && c.store().users.some((u) => [u.name.toLowerCase(), u.name.split(' ')[0].toLowerCase()].includes(w.slice(0, -2)))) return true; /* "Shaya's": all he has */
  if (t.when && days(w)) return true;
  const bareWords = w.replace(new RegExp(t.says.source, 'gi'), ' ').replace(GLUE, ' ').trim(); const said = w.match(new RegExp(t.says.source, 'i'))?.[0] ?? ''; if ((new RegExp(`\\b${called(t, 2, c)}\\b`).test(w) || /(?:[^s]s|people)$/.test(said)) && (!bareWords || bareWords !== w)) return true;
  return !!bareWords && (t.states ?? []).some(([r]) => new RegExp(`^(?:${r.source})$`, 'i').test(bareWords));
}

/** Understood, but there's none like that right now. */
export class None extends Problem {}
export interface Chosen { rows: Row[]; /** He said all of them. */ all: boolean; /** He named how many, and there are more or fewer. */ asked?: number }
/** Then the ones that are done, over or put away count too. */
const WIDE = /\b(done|finished|completed?|closed|solved|resolved|archived|put away|cancell?ed|paid|lost|won|signed|yesterday|last (?:week|month|year|sunday|monday|tuesday|wednesday|thursday|friday)|past|old|no.?shows?|didn'?t (?:come|show)|showed|came)\b/;
const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function choose(t: Thing, words: string, c: Ctx, all?: Row[]): Chosen {
  try { return mine(t, words, c, all); } catch (e) {
    if (e instanceof None || !(e instanceof Problem) || !THEIRS[t.key] || all) throw e; let l: Row[] = []; try { l = some(theirs(THEIRS[t.key], c.store()), words); } catch { /* neither */ } if (!l.length) throw e; return { rows: l, all: false };
  }
}
function mine(t: Thing, words: string, c: Ctx, all?: Row[]): Chosen {
  // "Goldberger; Hillcrest; Parkway Dental"
  const parts = words.split(/\s*;\s*/).filter((x) => x.trim()); if (parts.length > 1) { const l = parts.flatMap((x) => choose(t, x, c, all).rows); return { rows: [...new Map(l.map((r) => [r.id, r])).values()], all: false }; }
  const said = flat(words).replace(/^[ ,.-]+|[ ,.-]+$/g, ''), here = all ?? t.rows(c), beside = !all && WIDE.test(said) ? (t.more?.(c) ?? []) : []; all = beside.length ? [...here, ...beside.filter((r) => !here.some((x) => x.id === r.id))] : here; const pool = all; let w = ` ${said} `;
  const itself = [...pool, ...(t.more?.(c) ?? [])].filter((r) => bald(t.title(r, c)) === bald(said)); if (itself.length && new Set(itself.map((r) => r.id)).size === 1) return { rows: [itself[0]], all: false };      // its own name, word for word, comes before anything that could be read into it: "We come tomorrow"
  const none = () => new Problem(pool.length ? `I don't see ${words.trim() || 'that one'}. There's ${here.slice(0, 3).map((r) => t.title(r, c)).join('; ')}${here.length > 3 ? ` and ${here.length - 3} more` : ''}.` : `There are no ${t.more?.(c).length ? 'open ' : ''}${called(t, 2, c)} here${t.more?.(c).length ? ' any more' : ''}.`);
  if (!pool.length) { if (t.more?.(c).length && !beside.length) throw new None(none().say); throw none(); }
  // them, those, the same ones, it
  if (/^(them|those|these|it|that|this|that one|this one|the same( ones?)?|those ones|these ones|all of (them|those|these)|them all|all of it|him|her|(the )?(one|ones) (from )?(just now|before)|the (new|last) one)$/.test(said) || (/^(both|the rest|the others?)$/.test(said) && last.ids[t.key])) {
    const every = [...pool, ...(t.more?.(c) ?? [])], fresh = justNow(), l = every.some((r) => fresh.includes(r.id)) ? fresh : last.ids[t.key], mine = l ? l.map((id) => every.find((r) => r.id === id)).filter(Boolean) : []; if (/rest|other/.test(said)) return { rows: pool.filter((r) => !l.includes(r.id)), all: false }; if (mine.length) return { rows: mine, all: false }; if (/\b(all|them|those|these)\b/.test(said)) return { rows: pool, all: true };
  }
  // but not these
  const but = w.match(/\b(?:except(?:ing)?(?: for)?|but not|all but|everything but|everybody but|everyone but|besides|other than|not counting|apart from|minus|without counting|not the ones?|just not|only not)\s+(.+)$/) ?? w.match(/\bbut\s+(?:leave|keep|not)\s+(.+?)(?: (?:alone|there|where (?:it|they|he|she) (?:is|are)))?\s*$/);
  if (but) { const base = said.slice(0, said.length - but[0].trim().length).replace(/[ ,]+$/, ''); let m: Row[] = []; try { m = choose(t, but[1], c, pool).rows; } catch (e) { if (!(e instanceof None)) throw e; } const l = base && !/^(all|every\w*)$/.test(base) ? choose(t, base, c, pool).rows : here; return { rows: l.filter((r) => !m.some((x) => x.id === r.id)), all: false }; }
  const whole = /\b(all|every|everything|everybody|everyone|each|any|entire|whole)\b/.test(w); let rows = pool, used = false, why = ''; const eat = (r: RegExp) => { w = w.replace(r, ' '); used = true; };
  const s = c.store();
  // people by what they have: "everybody with a visit today", "who didn't sign yet"
  const by_ = t.key === 'person' ? through(said, c) : undefined; if (by_) { rows = rows.filter((r) => by_.ids.has(r.id)); w = ` ${by_.left} `; used = true; why = by_.why; }
  // what this thing understands by itself: the board's own filters
  const own = by_ ? undefined : t.hears?.(said, c); if (own) { rows = own.rows; w = ` ${flat(own.left)} `; used = true; }
  w = w.replace(new RegExp(t.says.source, 'gi'), ' ');
  // how many, and from which end
  let take = 0, from: 'first' | 'last' | undefined, by: ((r: Row) => number) | undefined; const much = (r: Row) => t.amount?.(r, c) ?? 0, when = (r: Row) => +new Date(t.when?.(r, c) ?? r.createdAt ?? 0);
  const most = w.match(new RegExp(`\\b(?:the )?(?:${N} )?(?:ones? |people )?(?:who |that |what )?(?:owes?|spent|spends?|paid|costs?)(?: (?:me|us))?(?: the)? (most|least)\\b`));
  const end = most ? null : w.match(new RegExp(`\\b(?:the )?(?:${N} )?(first|last|top|bottom|newest|latest|most recent|oldest|earliest|early|biggest|largest|highest|most expensive|smallest|lowest|cheapest|soonest|next)(?: ${N})?\\b`));
  if (most) { take = most[1] ? count(most[1]) : 1; from = 'first'; by = /least/.test(most[2]) ? much : (r) => -much(r); if (/owes?/.test(most[0]) && t.owes) { const o = t.owes; rows = rows.filter((r) => o(r, c) > 0); by = /least/.test(most[2]) ? (r) => o(r, c) : (r) => -o(r, c); } eat(new RegExp(esc(most[0]))); }
  else if (end && !/\b(last|next|first) (week|month|year|name|monday|tuesday|wednesday|thursday|sunday|friday|thing)\b/.test(w)) {
    const said_ = end[1] ?? end[3]; take = said_ ? count(said_) : /\bones\b/.test(w) && !/early/.test(end[2]) ? 3 : 1; from = /last|bottom/.test(end[2]) ? 'last' : 'first';
    by = /newest|latest|recent/.test(end[2]) ? (r) => -when(r) : /oldest|earliest|early|soonest|next/.test(end[2]) ? when : /big|larg|high|expens/.test(end[2]) ? (r) => -much(r) : /small|low|cheap/.test(end[2]) ? much : /last/.test(end[2]) && t.when ? when : undefined; eat(new RegExp(esc(end[0])));
  }
  for (const [r, is] of t.states ?? []) { const no = new RegExp(`\\b(?:not|aren'?t|isn'?t|wasn'?t|never|didn'?t get|without|no)\\s+(?:yet |been |an? )?(?:${r.source})`, 'i'), yes = new RegExp(`\\b(?:${r.source})\\b`, 'i'); if (no.test(w)) { rows = rows.filter((x) => !is(x, c)); eat(no); } else if (yes.test(w)) { rows = rows.filter((x) => is(x, c)); eat(yes); } }
  const older = t.when && w.match(new RegExp(`\\b(?:(?:older|longer|more) than|for over|over|not moved in|before the last|for)\\s+${N1}\\s+(day|week|month|year)s?(?: old| ago| late)?\\b`)); if (older) { const n = older[1] ? count(older[1]) : 1, k = n * ({ day: 1, week: 7, month: 30, year: 365 } as Record<string, number>)[older[2]] * DAY; rows = rows.filter((r) => Date.now() - when(r) > k); eat(new RegExp(older[0])); }
  const span = t.when && days(w); if (span) { const m = w.match(span.words)?.[0].replace(/^\s*(for|from|of|on) /, '').replace(/'s$/, '').trim() ?? 'then'; rows = rows.filter((r) => { const x = when(r); return x >= span.from && x < span.to; }); eat(span.words); if (!rows.length && t.key === 'person') throw new None(`Nobody new came in ${m}.`); if (!rows.length) throw new None(`There's nothing there ${new RegExp(`\\b(${WEEK.join('|')})\\b`).test(m) ? `on ${m.replace(/\b(\w)(?=\w*day\b)/, (x) => x.toUpperCase())}` : m}. ${here.length} ${called(t, here.length, c)} stand on other days.`); }
  // "after four", "before noon"
  const hour = t.when && w.match(/\b(after|before|at|from|until|till)\s+((?:\d{1,2}(?::\d\d)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon)(?:\s*(?:am|pm|o'?clock))?)(?= |$)(?! ?(?:days?|weeks?|months?|dollars|percent))/); if (hour) { const h = readTime(/noon/.test(hour[2]) ? 'noon' : `at ${hour[2].replace(/ ?o'?clock/, '')}`); if (h !== undefined) { const m = (r: Row) => { const d = new Date(when(r)); return d.getHours() * 60 + d.getMinutes(); }; rows = rows.filter((r) => (/after|from/.test(hour[1]) ? m(r) >= h : /at/.test(hour[1]) ? m(r) === h : m(r) < h)); eat(new RegExp(esc(hour[0]))); } }
  if (t.amount) { const D = '(?:over|above|more than|bigger than|at least|past)', U = '(?:under|below|less than|smaller than|up to|cheaper than)', AM = '(\\$?\\s?[\\d,.]+\\s?(?:k|thousand|hundred|grand|million)?|(?:(?:a|half|and|' + WORDS + '|forty|fifty|sixty|hundred|thousand|grand)\\s*)+)'; for (const [r, up] of [[D, true], [U, false]] as const) { const m = w.match(new RegExp(`\\b${r}\\s+${AM}(?:\\s*(?:dollars?|bucks))?`)), n = m && num(m[1]); if (m && n) { rows = rows.filter((x) => (up ? t.amount!(x, c) > n : t.amount!(x, c) < n)); eat(new RegExp(m[0].replace(/[$.]/g, '\\$&'))); } } }
  // one of his people, a town, a tag
  if (t.worker && /\b(without (?:an? )?(?:worker|owner|person|name(?: on it)?)|no ?(?:body|one) (?:has|on)(?: it| them)?|with no ?(?:body|one|name|worker|owner)(?: on (?:it|them))?|unassigned|that nobody has)\b/.test(w)) { rows = rows.filter((x) => !t.worker!(x, c)); why = `Each of the ${here.length} ${called(t, here.length, c)} has somebody already.`; eat(/\b(without (?:an? )?(?:worker|owner|person|name(?: on it)?)|no ?(?:body|one) (?:has|on)(?: it| them)?|with no ?(?:body|one|name|worker|owner)(?: on (?:it|them))?|unassigned|that nobody has)\b/); }
  for (const u of t.worker ? s.users : []) { const f = u.name.split(' ')[0].toLowerCase(), r = new RegExp(`\\b(?:${u.name.toLowerCase()}|${f})(?:'?s)?\\b`); if (r.test(w) && !s.contacts.some((k) => k.firstName.toLowerCase() === f && !new RegExp(`\\b${f}'?s\\b`).test(w))) { const l = rows.filter((x) => t.worker!(x, c) === u.id); if (l.length || !rows.some((x) => stands(plainRow(t, x, c), f))) { rows = l; why = `None of the ${here.length} ${called(t, here.length, c)} is with ${u.name}.`; eat(r); } } }
  if (t.worker && /\b(mine|my own|that i have)\b/.test(w)) { const me = s.users.find((u) => u.isCurrentUser)?.id; rows = rows.filter((x) => t.worker!(x, c) === me); eat(/\b(mine|my own|that i have)\b/); }
  for (const f of t.fields ?? []) for (const o of (f.kind === 'pick' || f.kind === 'tags') && f.picks ? [...f.picks(c)].sort((a, b) => b.name.length - a.name.length) : []) { const n = flat(o.name); if (n.length < 3) continue; const r = new RegExp(`(?<![\\w])${esc(n)}s?(?![\\w])`); if (!r.test(w)) continue; const is = (x: Row) => { const v = f.get(x, c); return Array.isArray(v) ? v.includes(o.id) : v === o.id; }; const l = rows.filter(is); if (l.length || f.kind === 'pick') { rows = l; eat(r); break; } }
  // a number that says how many: "two of them"
  if (!take) { const m = w.match(new RegExp(`\\b${N}\\b(?! ?(?:dollars|percent|%|days?|weeks?|months?|o'?clock|am|pm))`)); if (m && !/\d{3,}/.test(m[1])) { const n = count(m[1]); if (n > 0 && !(m[1] === 'one' && !/\bone of\b/.test(w))) { take = n; from ??= 'first'; eat(new RegExp(`\\b${m[1]}\\b`)); } } }
  if (!rows.length && used) throw new None(why || `There are none like that. ${here.length} ${called(t, here.length, c)} stand here.`);
  // names and words that stand on it
  const tidy = (x: string) => x.replace(GLUE, ' ').replace(/'s\b/g, '').replace(/[.,'-]/g, ' ').replace(/\s+/g, ' ').trim(), left = tidy(w);
  if (left) {
    const find = (x: string): Row[] => {
      const names = x.split(/\s+/), full = rows.filter((r) => plainRow(t, r, c).includes(` ${x} `) || flat(t.title(r, c)) === said); if (full.length) return full; const every = rows.filter((r) => { const p = plainRow(t, r, c); return names.every((n) => stands(p, n)); }); if (every.length) return every;
      const p = look(bare(x), s.contacts); return p.hit ? rows.filter((r) => t.who?.(r, c) === p.hit!.id) : [];      // Cline is Klein
    };
    let l = find(left); if (!l.length) { const segs = w.split(/\s*(?:,|&|\+|\band\b|\bor\b|\bplus\b|\balso\b|\bas well as\b)\s*/).map(tidy).filter(Boolean), each = segs.length > 1 ? segs.map(find) : left.split(' ').map((n) => rows.filter((r) => stands(plainRow(t, r, c), n))); if (each.length > 1 && each.every((x) => x.length)) l = rows.filter((r) => each.some((x) => x.includes(r))); }      // "Weiss and Klein"
    if (!l.length) {
      const him = t.key === 'person' ? undefined : look(bare(left), s.contacts).hit ?? (left.includes(' ') ? undefined : s.contacts.find((p) => flat(p.lastName) === left || flat(p.firstName) === left)); if (him) throw new None(`None of the ${here.length} ${called(t, here.length, c)} is ${fullName(him)}'s.`);
      const his = said.match(new RegExp(`\\b(${left.split(' ')[0]})(?:'?s)?(?: has| had|$)`))?.[1]; if (t.worker && his && !left.includes(' ') && his !== left + 's' && /\b(all|every\w*|whatever|whole)\b/.test(said)) throw new Problem(`Nobody on the team is called ${his[0].toUpperCase()}${his.slice(1).replace(/'?s$/, '')}. There's ${s.users.map((u) => u.name.split(' ')[0]).join(', ')}.`);
      throw used ? new Problem(`I don't see "${left}" there. There's ${rows.slice(0, 3).map((r) => t.title(r, c)).join('; ')}${rows.length > 3 ? ` and ${rows.length - 3} more` : ''}.`) : none();
    }
    rows = l; used = true;
  }
  // "that bill", "the task": one of them, and which one he hasn't said. The one from just now, else he's asked
  if (!used && !whole && !take && !by && rows.length > 1 && !new RegExp(`\\b${called(t, 2, c)}\\b`).test(said) && !/\w+s\b/.test((said.match(new RegExp(t.says.source, 'i'))?.[0] ?? 's').replace(/ss$/, ''))) { const l = last.ids[t.key]?.length === 1 ? rows.filter((r) => last.ids[t.key].includes(r.id)) : []; if (!l.length) throw new Problem(`Which ${called(t, 1, c)}? There's ${rows.slice(0, 3).map((r) => t.title(r, c)).join('; ')}.`); rows = l; }
  if (by) rows = [...rows].sort((a, b) => by!(a) - by!(b)); const asked = take && rows.length < take ? take : undefined; if (take) rows = from === 'last' ? rows.slice(-take) : rows.slice(0, take);
  if (!rows.length) throw new None(used ? why || `There are none like that. ${here.length} ${called(t, here.length, c)} stand here.` : `There are no ${called(t, 2, c)} here.`);
  // one name and several of them: he said one, so the one that moved last; "all of Weiss's" takes them all
  return { rows, all: whole && !used, asked };
}

/** His people by what they have or did: a visit today, a paper that isn't signed, a bill they paid this month, a review they didn't leave. */
const VIA: [string, RegExp, string?][] = [
  ['card', /\bon the board\b/], ['paper', /\b(papers?|contracts?|agreements?|sign(?:ed)?|signature)\b/], ['estimate', /\b(estimates?|quotes?|proposals?)\b/], ['ticket', /\b(tickets?|complain(?:ed|ts?|ing)?)\b/], ['review', /\b(reviews?)\b/],
  ['meeting', /\b(appointments?|visits?|meetings?|bookings?|booked|on the calendar)\b/], ['bill', /\b(invoices?|bills?|paid|bought|buy|spent)\b/],
];
function through(said: string, c: Ctx): { ids: Set<string>; left: string; why: string } | undefined {
  const s = c.store(), all = s.contacts.map((p) => p.id), not = /\b(?:without|no|never|did(?:n'?t| not)|do(?:n'?t| not)|does(?:n'?t| not)|haven'?t|hasn'?t|has no|have no|isn'?t|aren'?t)\b/.test(said), clean = (x: string) => x.replace(/\b(every(?:body|one)?|all|customers?|clients?|people|persons?|the|ones?|who|whose|that|which|with|have|has|had|having|got|get|gets|made|leave|left|wrote|did|an?|my|us|me|for|on|from|to|is|are|was|were|of|in|there|their|them|it|yet|already|still|names?|tell|and|coming|comes?)\b/g, ' ').replace(/\s+/g, ' ').trim();
  // a call nobody picked up
  if (/\bmissed (?:my |our |the )?calls?|calls? (?:i|we) missed|calls? nobody (?:took|picked up)\b/.test(said)) { const span = days(said), l = s.calls.filter((x) => x.direction === 'missed' && (!span || (+new Date(x.createdAt) >= span.from && +new Date(x.createdAt) < span.to))); return { ids: new Set(l.map((x) => x.contactId)), left: '', why: 'No missed call stands here.' }; }
  // a step of the board: "everybody in Estimate is out"
  const board = s.pipelines.find((p) => p.id === s.boardView[0].pipeline) ?? s.pipelines[0], step = board?.stages.find((x) => x.name.length > 3 && said.includes(x.name.toLowerCase())); if (step) return { ids: new Set(s.opportunities.filter((o) => o.stageId === step.id).map((o) => o.contactId)), left: clean(said.replace(step.name.toLowerCase(), ' ')), why: `Nobody stands in ${step.name}.` };
  const wish = said.match(/\b(?:asks?|asked|asking|wants?|wanted|interested|wrote|writes?|talks?|talked|called) (?:me |us )?(?:for|about|in|a|an)? ?(?:the |a |an |his |her |their |my )?(.+)$/)?.[1]?.trim(); if (wish && !days(wish) && !VIA.some(([, r]) => r.test(wish))) { const k = wish.replace(/\b(new|some|one|job|jobs|work)\b/g, '').trim().replace(/(?<=\w{3})s$/, ''); if (k.length > 2) { const has = (x: unknown) => String(x ?? '').toLowerCase().includes(k), ids = new Set([...s.opportunities.filter((o) => has(o.name)).map((o) => o.contactId), ...s.messages.filter((m) => m.direction === 'inbound' && has(m.body)).map((m) => s.conversations.find((v) => v.id === m.conversationId)?.contactId ?? ''), ...s.estimates.filter((x) => has(x.name) || x.lineItems.some((l) => has(l.name))).map((x) => x.contactId)]); return { ids, left: '', why: `Nobody asked about ${wish}.` }; } }
  if (/\b(owes?|owing|late with|behind)\b/.test(said)) return undefined; const via = VIA.find(([k, r]) => r.test(said) && things_(k));
  const span = days(said), hour = /\b(after|before|at|until) (\d|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon)/.test(said), soon = !via && (hour || (span && span.to > Date.now() && !/\b(came|new|added|joined|signed up|since|from)\b/.test(said) && !/this (month|year)/.test(said)));
  if (!via && !soon) return undefined; const t = things_(via?.[0] ?? 'meeting')!;
  // paid, and when: the day the money came, not the day of the bill
  if (t.key === 'bill' && /\b(paid|bought|buy|spent)\b/.test(said)) { const paid = s.invoices.filter((v) => v.status === 'paid' && (!span || (+new Date(v.paidAt ?? v.issuedAt) >= span.from && +new Date(v.paidAt ?? v.issuedAt) < span.to))).map((v) => v.contactId), ids = new Set(paid); return { ids: not ? new Set(all.filter((x) => !ids.has(x))) : ids, left: clean(said.replace(/\b(paid|pay|bought|buy|spent|anything|nothing|something|bills?|invoices?|never|didn'?t|haven'?t|hasn'?t|not)\b/g, ' ').replace(span?.words ?? /$^/, ' ')), why: not ? 'Everybody bought something.' : 'Nobody paid then.' }; }
  const answer = /\b(did(?:n'?t| not)|have(?:n'?t| not)|has(?:n'?t| not)|never|no) (?:answer(?:ed)?|reply|replied|said|decide[d]?)\b/.test(said), unsigned = t.key === 'paper' && not; let rest = clean(said.replace(VIA.find(([k]) => k === t.key)?.[1] ?? /$^/, ' ').replace(/\b(never|didn'?t|didn not|don'?t|doesn'?t|haven'?t|hasn'?t|isn'?t|aren'?t|without|no|not)\b/g, ' '));
  const say = answer ? 'waiting' : unsigned ? 'not signed' : rest || 'all'; if (answer) rest = rest.replace(/\b(answer(?:ed)?|reply|replied|said|decided?)\b/g, ' ').trim(); let ids: Set<string>; try { ids = new Set(choose(t, answer && rest ? `${say} ${rest}` : say, c).rows.map((r) => t.who?.(r, c)).filter(Boolean) as string[]); } catch (e) { if (!(e instanceof None) && rest && !answer && !unsigned) return undefined; ids = new Set(); }
  const flip = not && !answer && !unsigned; return { ids: flip ? new Set(all.filter((x) => !ids.has(x))) : ids, left: '', why: flip ? 'There is nobody without one.' : `Nobody has ${t.key === 'estimate' ? 'an estimate' : t.key === 'meeting' ? 'a visit' : t.key === 'paper' ? 'a paper' : 'one'} like that.` };
}
