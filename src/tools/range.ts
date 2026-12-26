/** A stretch of days with a number or a date in it: "the last two weeks", "in the next three months", "on January 5", "after the 5th", "by Friday", "next year". which.ts knows today, this week and the months by themselves. */
export interface Span { from: number; to: number; words: RegExp }
const MONTH = ['jan(?:uary)?', 'feb(?:ruary)?', 'mar(?:ch)?', 'apr(?:il)?', 'may', 'june?', 'july?', 'aug(?:ust)?', 'sept?(?:ember)?', 'oct(?:ober)?', 'nov(?:ember)?', 'dec(?:ember)?'], M = `(?:${MONTH.join('|')})`, DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const NUM: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, couple: 2, three: 3, few: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, sixty: 60, ninety: 90 }, N = `(\\d{1,3}|${Object.keys(NUM).filter((x) => x.length > 2 && x !== 'couple' && x !== 'few').join('|')}|(?:a )?couple(?: of)?|(?:a )?few)`;
const many = (x: string) => NUM[x.replace(/^a | of$/g, '')] ?? Number(x), day0 = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }, esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const plus = (d: Date, n: number, unit: string) => { const x = new Date(d); if (unit === 'day') x.setDate(x.getDate() + n); else if (unit === 'week') x.setDate(x.getDate() + n * 7); else if (unit === 'month') x.setMonth(x.getMonth() + n); else x.setFullYear(x.getFullYear() + n); return x; };
/** The one nearest to today: on December 30 "December 20" was ten days ago, "January 5" comes. */
const nearest = (at: (year: number) => Date) => { const y = new Date().getFullYear(), t = Date.now(); return [y - 1, y, y + 1].map(at).sort((a, b) => Math.abs(+a - t) - Math.abs(+b - t))[0]; };
const DATE = `(?:(${M})\\.? (\\d{1,2})(?:st|nd|rd|th)?(?! (?:am|pm|o'?clock))|the (\\d{1,2})(?:st|nd|rd|th)(?: of (${M}))?(?! (?:ones?|time|floor|street|avenue|card|row|line|step)\\b))(?=[ ,.?!]|$)`;
function dateOf(m: (string | undefined)[]): Date | undefined {
  const mon = m[0] ?? m[3], n = Number(m[1] ?? m[2]); if (!n || n > 31) return undefined; const k = mon ? MONTH.findIndex((x) => new RegExp(`^${x}$`).test(mon)) : -1; if (k >= 0) return nearest((y) => new Date(y, k, n));
  const t = day0(), l = [-1, 0, 1].map((x) => new Date(t.getFullYear(), t.getMonth() + x, n)); return l.find((d) => +d >= +t) ?? l[1];      // "the 5th" on December 30 is January 5
}
const weekday = (w: string, back: boolean) => { const t = day0(), i = DAYS.indexOf(w), d = (i - t.getDay() + 7) % 7; return plus(t, back ? (d ? d - 7 : 0) : d, 'day'); };
const start = (k: number) => nearest((y) => new Date(y, k, 1));
const R = {
  next: new RegExp(`\\b(?:(?:in|within|over|for|during|of) )?(?:the )?(?:next|coming) ${N} (day|week|month|year)s?\\b`),
  last: new RegExp(`\\b(?:(?:in|from|within|over|for|during|of) )?(?:the )?(?:last|past) ${N} (day|week|month|year)s?\\b`),
  coming: /\b(?:(?:within|over|during) (?:the )?(?:next|coming)|(?:in )?the coming) (week|month|year)\b/, past: /\b(?:(?:in|from|within|over|during) )?the past (week|month|year)\b/,
  within: /\b(?:in|within) (\d{1,3}|one|two|three|four|five|six|ten|thirty|sixty|ninety) (day|week|month)s\b/, year: /\b(?:(?:in|for|of) )?next year\b/, rest: /\b(?:(?:for|in) )?the rest of (?:the|this) (week|month|year)\b/,
  two: new RegExp(`\\b(?:from|between) ${DATE} (?:to|and|until|till|through) ${DATE}`), date: new RegExp(`\\b(before|by|until|till|after|since|from|on|for|of)? ?${DATE}(?: on)?`),
  side: new RegExp(`\\b(before|by|until|till|after|since) (?:the )?(?:(${DAYS.join('|')})|(${M})|(summer|winter|spring|fall|autumn)|(tomorrow|next week|next month|the end of the (?:week|month|year)|the end of (${M})))\\b`),
};
/** The words for such a stretch, wherever they stand in a sentence. */
export const RANGE = new RegExp(Object.values(R).map((x) => `(?:${x.source})`).join('|'));
export function range(w: string): Span | undefined {
  const t = day0(), out = (words: string, from: Date | number, to: Date | number): Span => ({ from: +from, to: +to, words: new RegExp(esc(words.trim())) }); let m: RegExpMatchArray | null;
  if ((m = w.match(R.next))) return out(m[0], t, plus(t, many(m[1]) || 1, m[2]));
  if ((m = w.match(R.last))) return out(m[0], plus(t, -(many(m[1]) || 1), m[2]), plus(t, 1, 'day'));
  if ((m = w.match(R.coming))) return out(m[0], t, plus(t, 1, m[1])); if ((m = w.match(R.past))) return out(m[0], plus(t, -1, m[1]), plus(t, 1, 'day'));
  if ((m = w.match(R.within))) return out(m[0], t, plus(t, many(m[1]), m[2]));
  if ((m = w.match(R.year))) return out(m[0], new Date(t.getFullYear() + 1, 0, 1), new Date(t.getFullYear() + 2, 0, 1));
  if ((m = w.match(R.rest))) return out(m[0], t, m[1] === 'week' ? plus(t, 7 - t.getDay(), 'day') : m[1] === 'month' ? new Date(t.getFullYear(), t.getMonth() + 1, 1) : new Date(t.getFullYear() + 1, 0, 1));
  if ((m = w.match(R.two))) { const a = dateOf(m.slice(1, 5)), b = dateOf(m.slice(5, 9)); if (a && b) return out(m[0], a, plus(b < a ? plus(b, 1, 'month') : b, 1, 'day')); }
  if ((m = w.match(R.date))) { const d = dateOf(m.slice(2, 6)); if (d) return m[1] === 'before' ? out(m[0], 0, d) : /^(by|until|till)$/.test(m[1] ?? '') ? out(m[0], 0, plus(d, 1, 'day')) : m[1] === 'after' ? out(m[0], plus(d, 1, 'day'), 864e13) : m[1] === 'since' || (m[1] === 'from' && / on$/.test(m[0])) ? out(m[0], m[1] === 'since' && d > t ? plus(d, -1, m[5] || m[2] ? 'year' : 'month') : d, m[1] === 'since' ? Date.now() + 6e4 : 864e13) : out(m[0], d, plus(d, 1, 'day')); }
  if ((m = w.match(R.side))) {
    const [, how, wd, mon, s, x = '', endOf] = m, i = mon ?? endOf ? MONTH.findIndex((y) => new RegExp(`^${y}$`).test(mon ?? endOf)) : -1, back = how === 'since', month = (d: Date, n = 1) => new Date(d.getFullYear(), d.getMonth() + n, 1);
    const a = wd ? weekday(wd, back) : i >= 0 ? start(i) : s ? start(({ winter: 11, spring: 2, summer: 5, fall: 8, autumn: 8 } as Record<string, number>)[s]) : /tomorrow/.test(x) ? plus(t, 1, 'day') : /week$/.test(x) ? plus(t, 7 - t.getDay(), 'day') : /month$/.test(x) ? month(t) : new Date(t.getFullYear() + 1, 0, 1);      // the day it begins
    const z = wd || /tomorrow/.test(x) ? plus(a, 1, 'day') : i >= 0 ? month(a) : s ? month(a, 3) : /^next week/.test(x) ? plus(a, 7, 'day') : /^next month/.test(x) ? month(a) : a, over = (d: Date) => ((i >= 0 || s) && d <= t && how !== 'after' ? plus(d, 1, 'year') : d);      // and the day after it
    return how === 'before' ? out(m[0], 0, over(endOf ? z : a)) : /^(by|until|till)$/.test(how) ? out(m[0], 0, (i >= 0 && !endOf) || s ? over(a) : z) : back ? out(m[0], a > t ? plus(a, -1, 'year') : a, Date.now() + 6e4) : out(m[0], z, 864e13);
  }
  return undefined;
}
