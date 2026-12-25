/** One, some or all: "the three late ones", "everybody from Monsey", "all but Weiss", "the ones over ten thousand", "the last two", "them". */
import { bare, fullName, look } from '@/assistant/people';
import { num } from '@/assistant/num';
import { Problem, type Ctx } from '@/assistant/types';
import type { Row, Thing } from './types';

const DAY = 864e5, WORDS = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty', N = `(\\d{1,3}|${WORDS}|a couple(?: of)?|a few)`;
const count = (w: string) => (/couple/.test(w) ? 2 : /few/.test(w) ? 3 : num(w) ?? 1);
/** What was meant last, by kind: "them", "those", "the same ones". */
export const last = { key: '', ids: {} as Record<string, string[]> };
export const remember = (t: Thing, rows: Row[]) => { last.key = t.key; last.ids[t.key] = rows.map((r) => r.id); };
export const called = (t: Thing, n: number, c: Ctx) => { const x = n === 1 ? t.one : t.many; return typeof x === 'function' ? x(c) : x; };

const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), WEEK = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
/** A stretch of days out of his words: from, until. */
export function days(w: string): { from: number; to: number; words: RegExp } | undefined {
  const t = startOf(new Date()), d = new Date().getDay(), r = (words: RegExp, a: number, b: number) => ({ words, from: t + a * DAY, to: t + b * DAY });
  if (/\bthe day after tomorrow\b/.test(w)) return r(/the day after tomorrow/, 2, 3); if (/\btomorrow\b/.test(w)) return r(/(for |on )?tomorrow/, 1, 2); if (/\byesterday\b/.test(w)) return r(/(from |of )?yesterday/, -1, 0); if (/\b(today|tonight|this morning)\b/.test(w)) return r(/(for |from |of )?(today|tonight|this morning)('s)?/, 0, 1);
  if (/\bnext week\b/.test(w)) return r(/(for |of )?next week/, 7 - d, 14 - d); if (/\blast week\b/.test(w)) return r(/(from |of )?last week/, -7 - d, -d); if (/\bthis week\b/.test(w)) return r(/(for |from |of )?this week/, -d, 7 - d);
  const now = new Date(), m = (k: number) => new Date(now.getFullYear(), now.getMonth() + k, 1).getTime(); if (/\b(this|last|next) month\b/.test(w)) { const k = /last month/.test(w) ? -1 : /next month/.test(w) ? 1 : 0; return { words: /(for |from |of )?(this|last|next) month/, from: m(k), to: m(k + 1) }; }
  const i = WEEK.findIndex((x) => new RegExp(`\\b${x}s?\\b`).test(w)); if (i >= 0) { const back = new RegExp(`\\blast ${WEEK[i]}`).test(w), n = back ? -(((d - i + 6) % 7) + 1) : (i - d + 7) % 7 || (/next/.test(w) ? 7 : 0); return r(new RegExp(`(on |for |from |of )?(this |next |last )?${WEEK[i]}('?s)?`), n, n + 1); }
  return undefined;
}
const GLUE = /\b(the|a|an|my|our|his|her|their|your|me|us|of|in|on|at|from|for|with|by|to|and|or|that|which|who|whose|is|are|was|were|has|have|had|ones?|thing|things|stuff|please|just|only|also|now|still|there|here|this|these|right|over there|sitting|standing|s|it|i|we|you|he|she|they|all|every(?:thing|body|one)?|each|any(?:thing|body|one)?|somebody|both|entire|whole|bunch|lot|list|board|page|screen|column|step|stage|new)\b/g;
const flat = (s: string) => s.toLowerCase().replace(/[\u2019`]/g, "'").replace(/[^\p{L}\p{N}$.,'% -]/gu, ' ').replace(/\s+/g, ' ').trim();
const plainRow = (t: Thing, r: Row, c: Ctx) => { const s = c.store(), p = t.who?.(r, c), k = p ? s.contacts.find((x) => x.id === p) : undefined; return ` ${flat(`${t.title(r, c)} ${t.text?.(r, c) ?? ''} ${k ? `${fullName(k)} ${k.town ?? ''}` : ''}`)} `; };

/** Does he mean more than one plain name? "all", "the late ones", "Coleman and Katz", "the biggest one", "them". */
const SET = new RegExp(`\\b(all|every\\w*|each|both|them|those|these|ones|others?|rest|anybody|anyone|but|except|besides|first|last|top|newest|oldest|latest|biggest|largest|smallest|cheapest|highest|lowest|most|same|mine|${N.slice(1, -1).replace('\\d{1,3}|', '')}|\\d{1,2})\\b|;|,|\\s(?:and|&|or|plus)\\s`, 'i');
export function several(t: Thing, words: string, c: Ctx): boolean {
  const w = flat(words); if (!w || /^(mr|mrs)\.? and (mr|mrs)\b/.test(w) || /^\D{0,5}\d{3,}$/.test(w)) return false; const l = [...t.rows(c), ...(t.more?.(c) ?? [])];
  if (l.some((r) => flat(t.title(r, c)) === w) || (t.who && c.store().contacts.some((p) => flat(fullName(p)) === w))) return false; if (SET.test(w)) return true;
  const bareWords = w.replace(new RegExp(t.says.source, 'gi'), ' ').replace(GLUE, ' ').trim(); if (new RegExp(`\\b${called(t, 2, c)}\\b`).test(w) && (!bareWords || bareWords !== w)) return true;
  return !!bareWords && (t.states ?? []).some(([r]) => new RegExp(`^(?:${r.source})$`, 'i').test(bareWords));
}

/** Understood, but there's none like that right now. */
export class None extends Problem {}
export interface Chosen { rows: Row[]; /** He said all of them. */ all: boolean; /** He named how many, and there are more or fewer. */ asked?: number }
export function choose(t: Thing, words: string, c: Ctx, all: Row[] = t.rows(c)): Chosen {
  const said = flat(words); let w = ` ${said} `;
  const none = () => new Problem(all.length ? `I don't see ${words.trim() || 'that one'}. There's ${all.slice(0, 3).map((r) => t.title(r, c)).join('; ')}${all.length > 3 ? ` and ${all.length - 3} more` : ''}.` : `There are no ${t.more?.(c).length ? 'open ' : ''}${called(t, 2, c)} here${t.more?.(c).length ? ' any more' : ''}.`);
  if (!all.length) throw none();
  // them, those, the same ones, it
  if (/^(them|those|these|it|that|this|that one|this one|the same( ones?)?|those ones|these ones|all of (them|those|these)|them all|all of it|him|her)$/.test(said) || (/^(both|the rest)$/.test(said) && last.ids[t.key])) {
    const l = last.ids[t.key], mine = l ? all.filter((r) => l.includes(r.id)) : []; if (/rest/.test(said)) return { rows: all.filter((r) => !l.includes(r.id)), all: false }; if (mine.length) return { rows: mine, all: false }; if (/\b(all|them|those|these)\b/.test(said)) return { rows: all, all: true };
  }
  // but not these
  const but = w.match(/\b(?:except(?:ing)?(?: for)?|but not|all but|everything but|everybody but|everyone but|besides|other than|not counting|apart from|minus|not the ones?|just not|only not)\s+(.+)$/) ?? w.match(/\bbut\s+(?:leave|keep|not)\s+(.+?)(?: (?:alone|there|where (?:it|they|he|she) (?:is|are)))?\s*$/);
  if (but) { const base = said.slice(0, said.length - but[0].trim().length).trim(), m = choose(t, but[1], c, all).rows, l = base && !/^(all|every\w*)$/.test(base) ? choose(t, base, c, all).rows : all; return { rows: l.filter((r) => !m.includes(r)), all: false }; }
  const whole = /\b(all|every|everything|everybody|everyone|each|any|entire|whole)\b/.test(w); let rows = all, used = false; const eat = (r: RegExp) => { w = w.replace(r, ' '); used = true; };
  const s = c.store();
  // what this thing understands by itself: the board's own filters
  const own = t.hears?.(said, c); if (own) { rows = own.rows; w = ` ${flat(own.left)} `; used = true; }
  w = w.replace(new RegExp(t.says.source, 'gi'), ' ');
  // how many, and from which end
  let take = 0, from: 'first' | 'last' | undefined, by: ((r: Row) => number) | undefined; const end = w.match(new RegExp(`\\b(?:the )?(first|last|top|bottom|newest|latest|most recent|oldest|biggest|largest|highest|most expensive|smallest|lowest|cheapest)(?: ${N})?\\b`));
  if (end && !/\blast (week|month|year|name|monday|tuesday|wednesday|thursday|sunday|friday)\b/.test(w)) {
    take = end[2] ? count(end[2]) : 1; from = /last|bottom/.test(end[1]) ? 'last' : 'first'; const at = (r: Row) => +new Date(t.when?.(r, c) ?? r.createdAt ?? 0), much = (r: Row) => t.amount?.(r, c) ?? 0;
    by = /newest|latest|recent/.test(end[1]) ? (r) => -at(r) : /oldest/.test(end[1]) ? at : /big|larg|high|expens/.test(end[1]) ? (r) => -much(r) : /small|low|cheap/.test(end[1]) ? much : undefined; eat(new RegExp(end[0]));
  }
  for (const [r, is] of t.states ?? []) { const no = new RegExp(`\\b(?:not|aren'?t|isn'?t|never|didn'?t get|without)\\s+(?:yet |been |an? )?(?:${r.source})`, 'i'), yes = new RegExp(`\\b(?:${r.source})\\b`, 'i'); if (no.test(w)) { rows = rows.filter((x) => !is(x, c)); eat(no); } else if (yes.test(w)) { rows = rows.filter((x) => is(x, c)); eat(yes); } }
  const older = t.when && w.match(new RegExp(`\\b(?:older than|more than|over|not moved in|before the last)\\s+${N}\\s+(day|week|month|year)s?(?: old| ago)?\\b`)); if (older) { const n = count(older[1]) * ({ day: 1, week: 7, month: 30, year: 365 } as Record<string, number>)[older[2]] * DAY; rows = rows.filter((r) => Date.now() - +new Date(t.when!(r, c) ?? 0) > n); eat(new RegExp(older[0])); }
  const span = t.when && days(w); if (span) { const m = w.match(span.words)?.[0].replace(/^(for|from|of|on) /, '').trim() ?? 'then'; rows = rows.filter((r) => { const x = +new Date(t.when!(r, c) ?? 0); return x >= span.from && x < span.to; }); eat(span.words); if (!rows.length) throw new None(`There's nothing there ${/day$/.test(m) ? `on ${m[0].toUpperCase()}${m.slice(1)}` : m}. ${all.length} ${called(t, all.length, c)} stand on other days.`); }
  if (t.amount) { const D = '(?:over|above|more than|bigger than|at least)', U = '(?:under|below|less than|smaller than|up to|cheaper than)', AM = '(\\$?\\s?[\\d,.]+\\s?(?:k|thousand|hundred|grand|million)?|(?:(?:a|half|and|' + WORDS + '|forty|fifty|sixty|hundred|thousand|grand)\\s*)+)'; for (const [r, up] of [[D, true], [U, false]] as const) { const m = w.match(new RegExp(`\\b${r}\\s+${AM}(?:\\s*(?:dollars|bucks))?`)), n = m && num(m[1]); if (m && n) { rows = rows.filter((x) => (up ? t.amount!(x, c) > n : t.amount!(x, c) < n)); eat(new RegExp(m[0].replace(/[$.]/g, '\\$&'))); } } }
  // one of his people, a town, a tag
  for (const u of t.worker ? s.users : []) { const f = u.name.split(' ')[0].toLowerCase(), r = new RegExp(`\\b(?:${u.name.toLowerCase()}|${f})(?:'?s)?\\b`); if (r.test(w) && !s.contacts.some((k) => k.firstName.toLowerCase() === f && !new RegExp(`\\b${f}'?s\\b`).test(w))) { const l = rows.filter((x) => t.worker!(x, c) === u.id); if (l.length) { rows = l; eat(r); } } }
  if (t.worker && /\b(mine|my own|that i have)\b/.test(w)) { const me = s.users.find((u) => u.isCurrentUser)?.id; rows = rows.filter((x) => t.worker!(x, c) === me); eat(/\b(mine|my own|that i have)\b/); }
  for (const f of t.fields ?? []) for (const o of (f.kind === 'pick' || f.kind === 'tags') && f.picks ? [...f.picks(c)].sort((a, b) => b.name.length - a.name.length) : []) { const n = flat(o.name); if (n.length < 3) continue; const r = new RegExp(`(?<![\\w])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?(?![\\w])`); if (!r.test(w)) continue; const is = (x: Row) => { const v = f.get(x, c); return Array.isArray(v) ? v.includes(o.id) : v === o.id; }; const l = rows.filter(is); if (l.length || f.kind === 'pick') { rows = l; eat(r); break; } }
  // a number that says how many: "two of them"
  if (!take) { const m = w.match(new RegExp(`\\b${N}\\b(?! ?(?:dollars|percent|%|days?|weeks?|months?|o'?clock|am|pm))`)); if (m && !/\d{3,}/.test(m[1])) { const n = count(m[1]); if (n > 0 && !(m[1] === 'one' && !/\bone of\b/.test(w))) { take = n; from ??= 'first'; eat(new RegExp(`\\b${m[1]}\\b`)); } } }
  if (!rows.length && used) throw new None(`There are none like that. ${all.length} ${called(t, all.length, c)} stand here.`);
  // names and words that stand on it
  const left = w.replace(GLUE, ' ').replace(/'s\b/g, '').replace(/[.,'-]/g, ' ').replace(/\s+/g, ' ').trim();
  if (left) {
    const names = left.split(/\s+/), full = rows.filter((r) => plainRow(t, r, c).includes(` ${left} `) || flat(t.title(r, c)) === said), every = full.length ? full : rows.filter((r) => { const x = plainRow(t, r, c); return names.every((n) => x.includes(` ${n}`)); });
    let l = every; if (!l.length) { const some = names.map((n) => rows.filter((r) => plainRow(t, r, c).includes(` ${n}`))); if (some.every((x) => x.length)) l = rows.filter((r) => some.some((x) => x.includes(r))); }      // "Weiss and Klein"
    if (!l.length) { const p = look(bare(left), s.contacts), m = p.hit ? rows.filter((r) => t.who?.(r, c) === p.hit!.id) : []; if (m.length) l = m; }      // Cline is Klein
    if (!l.length) throw none(); rows = l; used = true;
  }
  if (by) rows = [...rows].sort((a, b) => by!(a) - by!(b)); const asked = take && rows.length < take ? take : undefined; if (take) rows = from === 'last' ? rows.slice(-take) : rows.slice(0, take);
  if (!rows.length) throw new None(used ? `There are none like that. ${all.length} ${called(t, all.length, c)} stand here.` : `There are no ${called(t, 2, c)} here.`);
  // one name and several of them: he said one, so the one that moved last; "all of Weiss's" takes them all
  return { rows, all: whole && !used, asked };
}
