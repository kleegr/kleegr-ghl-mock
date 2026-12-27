/** Reads a question the way people say it: which days, which customer, who of the team, which town, "only over thirty days", "without Klein". */
import type { Contact, ID, Product, User } from '@/types';
import { num } from '@/assistant/num';
import { look, sound } from '@/assistant/people';
import { addDays, DAY, startOfDay } from '@/data/hours';
import type { StoreState } from '@/store/useStore';
import { range } from '@/tools/range';

export type State = StoreState;
export interface Span { from: number; to: number; /** "this week" */ label: string }
export interface Read {
  /** The question, small letters, one space before and after. */
  q: string;
  /** The days it names. Without a hint "Tuesday" is the next one; for things that are over it's the last one. */
  span: (dir?: 'back' | 'ahead') => Span | undefined;
  who?: Contact;
  /** He wrote a name that only sounds like this one. */
  guessed?: string;
  without?: Contact;
  staff?: User;
  town?: string;
  source?: string;
  tag?: string;
  service?: Product;
  /** "over 30 days", "longer than a week" */
  over?: number;
  /** "the top five" */
  top?: number;
}

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const N = '(\\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|sixty|ninety|a couple of|a few)';
const many = (w: string) => (/^an?$/.test(w) ? 1 : /couple/.test(w) ? 2 : /few/.test(w) ? 3 : num(w) ?? 1);
const UNIT: Record<string, number> = { day: 1, week: 7, month: 30, year: 365 };
const Cap = (w: string) => w[0].toUpperCase() + w.slice(1);
/** Letters only, so "Klein's" and "klein," are Klein, and "what's" is "what is". */
export const plain = (w: string) => ` ${w.toLowerCase().replace(/[’`]/g, "'").replace(/\b(what|who|when|where|how|that|it|there|here)'?s\b/g, '$1 is').replace(/'s\b/g, '').replace(/[^a-z0-9$%.' ]+/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim()} `;

export function spanIn(q: string, dir: 'back' | 'ahead' = 'ahead', now = Date.now()): Span | undefined {
  const today = startOfDay(now), day = (n: number, label: string): Span => ({ from: addDays(today, n), to: addDays(today, n + 1), label }), week = addDays(today, -new Date(today).getDay());
  const month = (n: number, label: string): Span => { const d = new Date(today); return { from: +new Date(d.getFullYear(), d.getMonth() + n, 1), to: +new Date(d.getFullYear(), d.getMonth() + n + 1, 1), label }; };
  let m: RegExpMatchArray | null;
  if (/ (last|yesterday) (night|evening) | overnight | during the night /.test(q)) return { from: addDays(today, -1) + 18 * 36e5, to: today + 9 * 36e5, label: 'last night' };
  // a date, or a day with "by", "before", "after", "since": "on January 5", "after the 5th", "by Friday"
  const far = range(q.trim()), said = far ? (q.match(far.words)?.[0] ?? '').trim() : '';
  if (far && (/\d(?:st|nd|rd|th)?(?: on)?$|\d(?:st|nd|rd|th)? (?:to|and|until|till|through|of) /.test(said) || /^(?:before|by|until|till|after|since) (?:the end of |(?:\w+day|tomorrow|next (?:week|month))$)/.test(said))) return { from: far.from || (dir === 'ahead' ? today : 0), to: far.to > 8e15 ? (dir === 'back' ? now : addDays(Math.max(far.from, today), 60)) : far.to, label: `${/^(?:on|before|by|until|till|after|since|from|between|for|of)\b/.test(said) ? '' : 'on '}${said.replace(new RegExp(`\\b(?:${[...MONTHS, ...WEEKDAYS].join('|')})\\b`, 'g'), Cap)}` };
  if (/ day after tomorrow /.test(q)) return day(2, 'the day after tomorrow');
  if (/ tomorrow /.test(q)) return day(1, 'tomorrow');
  if (/ day before yesterday /.test(q)) return day(-2, 'the day before yesterday');
  if (/ yesterday /.test(q)) return day(-1, 'yesterday');
  if (/ (today|tonight|right now|this (morning|afternoon|evening)) /.test(q)) return day(0, 'today');
  if (/ next week /.test(q)) return { from: addDays(week, 7), to: addDays(week, 14), label: 'next week' };
  if (/ (last|previous|past) week | week before /.test(q)) return { from: addDays(week, -7), to: week, label: 'last week' };
  if (/ (this|the|current|all) week /.test(q)) return { from: week, to: addDays(week, 7), label: 'this week' };
  if (/ next month /.test(q)) return month(1, 'next month');
  if (/ (last|previous|past) month | month before /.test(q)) return month(-1, 'last month');
  if (/ (this|the|current) month /.test(q)) return month(0, 'this month');
  if (/ last year /.test(q)) { const y = new Date(today).getFullYear(); return { from: +new Date(y - 1, 0, 1), to: +new Date(y, 0, 1), label: 'last year' }; }
  if (/ (this|the) year | so far /.test(q)) { const y = new Date(today).getFullYear(); return { from: +new Date(y, 0, 1), to: +new Date(y + 1, 0, 1), label: 'this year' }; }
  if ((m = q.match(new RegExp(` (?:last|past|previous) ${N} (day|week|month|year)s? `)))) { const n = many(m[1]) * UNIT[m[2]]; return { from: addDays(today, -n), to: now, label: `in the last ${m[1]} ${m[2]}${many(m[1]) === 1 ? '' : 's'}` }; }
  if ((m = q.match(new RegExp(` (?:next|coming) ${N} (day|week|month)s? `)))) { const n = many(m[1]) * UNIT[m[2]]; return { from: today, to: addDays(today, n + 1), label: `in the next ${m[1]} ${m[2]}${many(m[1]) === 1 ? '' : 's'}` }; }
  if (/ since (the )?summer /.test(q)) { const y = new Date(today).getFullYear(), at = +new Date(y, 8, 1); return { from: at < now ? at : +new Date(y - 1, 8, 1), to: now, label: 'since the summer' }; }
  if (/ (before|until) (the )?summer /.test(q)) { const y = new Date(today).getFullYear(), at = +new Date(y, 5, 1); return { from: today, to: at > now ? at : +new Date(y + 1, 5, 1), label: 'before the summer' }; }
  if ((m = q.match(new RegExp(` (since|in|before|until|by) (${MONTHS.join('|')}) `)))) {
    const i = MONTHS.indexOf(m[2]), y = new Date(today).getFullYear(); let at = +new Date(y, i, 1);
    if (m[1] === 'since') { if (at > now) at = +new Date(y - 1, i, 1); return { from: at, to: now, label: `since ${Cap(m[2])}` }; }
    if (m[1] !== 'in') { if (at < now) at = +new Date(y + 1, i, 1); return { from: today, to: at, label: `before ${Cap(m[2])}` }; }
    if (dir === 'back' && at > now) at = +new Date(y - 1, i, 1); if (dir === 'ahead' && +new Date(new Date(at).getFullYear(), i + 1, 1) < now) at = +new Date(y + 1, i, 1);
    return { from: at, to: +new Date(new Date(at).getFullYear(), i + 1, 1), label: `in ${Cap(m[2])}` };
  }
  const i = WEEKDAYS.findIndex((x) => new RegExp(` (${x}|${x.slice(0, 3)}|${x}s) `).test(q));
  if (i >= 0) { const w = new Date(today).getDay(), n = dir === 'ahead' && !/ last /.test(q) ? (i - w + 7) % 7 || 7 : -((w - i + 7) % 7 || 7); return day(n, `${n < 0 ? 'last ' : 'on '}${Cap(WEEKDAYS[i])}`); }
  return undefined;
}

const has = (q: string, w: string) => !!w && q.includes(` ${w.toLowerCase()} `);
/** Words that stand in half the questions and are also names. */
const NOT_NAMES = new Set('the who how what when where which why did does do is are was were can could will would should has have had any my our me and or in on at for from of to a an i we ok okay google facebook instagram website january february march april may june july august september october november december sunday monday tuesday wednesday thursday friday saturday show tell give list ai mr mrs ms dr'.split(' '));

function person(q: string, said: string, s: Pick<State, 'contacts' | 'users'>, taken: string[]): { who?: Contact; guessed?: string } {
  const full = s.contacts.find((c) => has(q, plain(`${c.firstName} ${c.lastName}`).trim())); if (full) return { who: full };
  const last = s.contacts.filter((c) => c.lastName.length > 1 && has(q, plain(c.lastName).trim())); if (last.length) return { who: last[0] };
  const names = [...said.matchAll(/(^|[\s"(])((?:mr|mrs|ms|dr)\.? )?([A-Z][a-z']+)/gi)].filter((m) => /[A-Z]/.test(m[3][0]) || m[2]).map((m) => ({ w: m[3].replace(/'s?$/, ''), title: !!m[2], first: m.index === 0 })).filter((x) => !NOT_NAMES.has(x.w.toLowerCase()) && !taken.includes(x.w.toLowerCase()));
  for (const n of names) { const c = s.contacts.find((x) => x.firstName.toLowerCase() === n.w.toLowerCase()); if (c) return { who: c }; }
  for (const n of names) { if (n.first && !n.title) continue; const r = look(n.w, s.contacts); if (r.hit && (r.sure || sound(n.w) === sound(r.hit.lastName))) return { who: r.hit, guessed: r.sure ? undefined : n.w }; }
  return {};
}

export function read(said: string, s: State): Read {
  const q = plain(said), out = q.search(/ (without|except|besides|not counting|leave out|but not) /), front = out >= 0 ? `${q.slice(0, out)} ` : q, rest = out >= 0 ? q.slice(out).replace(/^ (without|except|besides|not counting|leave out|but not)/, '') : '';
  const cut = out >= 0 ? said.slice(0, said.toLowerCase().search(/\b(without|except|besides|not counting|leave out|but not)\b/)) : said;
  const towns = Array.from(new Set(s.contacts.map((c) => c.town).filter(Boolean) as string[])), sources = Array.from(new Set(s.contacts.map((c) => c.source))), tags = Array.from(new Set(s.contacts.flatMap((c) => c.tags)));
  const staff = s.users.find((u) => has(front, u.name) || has(front, u.name.split(' ')[0]));
  const town = towns.filter((t) => has(front, t)).sort((a, b) => b.length - a.length)[0], source = sources.find((x) => has(front, x) || (x === 'Referral' && / (referr\w*|recommend\w*|word of mouth|through a friend) /.test(front)) || (x === 'Website' && / (web ?site|web|site) /.test(front)) || (x === 'Walk-in' && / walk(ed)? in s? ?/.test(front)));
  const tag = tags.find((t) => has(front, t) || (t === 'regular' && / regulars /.test(front)) || (t === 'vip' && / vips /.test(front)));
  const service = [...s.products].sort((a, b) => b.name.length - a.name.length).find((p) => has(front, plain(p.name).trim()) || has(front, `${plain(p.name).trim()}s`) || has(front, plain(p.name.split(',')[0]).trim()));
  const taken = [...(town ?? '').toLowerCase().split(' '), ...(source ?? '').toLowerCase().split(' '), ...(service?.name ?? '').toLowerCase().split(/\W+/), ...(staff?.name ?? '').toLowerCase().split(' '), ...s.account.name.toLowerCase().split(/\W+/)];
  const { who, guessed } = person(front, cut, s, taken);
  const o = front.match(new RegExp(` (?:over|more than|longer than|older than|at least|above) ${N} (day|week|month|year)s? `)) ?? front.match(new RegExp(` (?:for|in) (?:more than |over )?${N} (day|week|month|year)s? `)), t = front.match(/ (?:top|best|biggest|first) (\d+|three|five|ten) /) ?? front.match(/ (\d+|three|five|ten) (?:best|biggest|top) /);
  return { q: front, span: (dir) => spanIn(front, dir), who: staff && !who ? undefined : who, guessed, without: rest ? person(rest, rest.replace(/\b[a-z]/g, (x) => x.toUpperCase()), s, []).who : undefined, staff: who ? undefined : staff, town, source, tag, service, over: o ? many(o[1]) * UNIT[o[2]] : undefined, top: t ? num(t[1]) : undefined };
}

export const nameOf = (s: Pick<State, 'contacts'>, id?: ID) => { const c = s.contacts.find((x) => x.id === id); return c ? `${c.firstName} ${c.lastName}`.trim() : 'Somebody'; };
export const daysAgo = (iso: string) => Math.max(0, Math.floor((Date.now() - +new Date(iso)) / DAY));
export const within = (iso: string | undefined, span?: Span) => !!iso && (!span || (+new Date(iso) >= span.from && +new Date(iso) < span.to));
