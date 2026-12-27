/**
 * "The third one", "the second and the fourth", "number 3", "the one on the top": he counts what stands in front of him. The order is the page's own, from the first line he can see;
 * no page of that kind open: the ones just read out to him, else the way the page would show them.
 */
const NAMES = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const ONE = `(?:${NAMES.join('|')}|\\d{1,2}(?:st|nd|rd|th)|(?:number|no\\.?|nr\\.?|#) ?(?:\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten)|last|second to last|next to last|top|bottom|middle)`;
const NUMS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const LIST = new RegExp(`^(?:the )?${ONE}(?: one)?(?:(?: ?,| ?;)? ?(?:and |& |, ?)?(?:the )?${ONE}(?: one)?)*(?: (?:ones?|from the (?:top|bottom)|on the list|here|there|in the list|in the row))*$`, 'i');
/** What was just read out to him, as long as nothing else happened: "the second one" is the second he heard. */
export const read = { ids: [] as string[] };
/** Which places he counts, 0 is the first, -1 the last. Nothing when he says anything else beside it. */
export function places(words: string, /** what the things are called, so that "the third bill" is the third one */ nouns: string[], /** with days on it "the 3rd" is a date */ dated = false, /** other words for things don't count as this one */ wide = true): number[] | undefined {
  const names = nouns.filter(Boolean).sort((a, b) => b.length - a.length).map((x) => x.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  let w = words.toLowerCase().replace(/[.!?"]+/g, ' ').replace(/\s+/g, ' ').trim(); if (names) w = w.replace(new RegExp(`\\b(?:${names}${wide ? '|lines?|rows?|things?|entry|entries|cards?|deals?|jobs?|leads?|customers?|clients?|contacts?|people|person|tasks?|bills?|invoices?|appointments?|visits?|calls?|messages?|chats?|tickets?|estimates?|orders?' : ''})\\b`, 'g'), ' ').replace(/\s+/g, ' ').trim(); w = w.replace(/\bone (?=(?:on|at) the (top|bottom|end|middle))/, '').replace(/^(?:the )?(?:on|at|in) the (top|bottom|middle|end)$/, (_m, x: string) => (x === 'end' ? 'the last' : `the ${x}`));
  if (!LIST.test(w) || (dated && /\d(?:st|nd|rd|th)(?! ones?\b)/.test(w))) return undefined; const back = /from the bottom/.test(w), l = [...w.replace(/from the (?:top|bottom).*$/, '').matchAll(new RegExp(`\\b(?:second to last|next to last)\\b|${ONE}`, 'g'))].map(([x]) => { const d = x.match(/\d+/); if (/to last/.test(x)) return -2; if (x === 'last' || x === 'bottom') return -1; if (x === 'top') return 0; if (x === 'middle') return NaN; if (d) return Number(d[0]) - 1; const i = NAMES.indexOf(x); return i >= 0 ? i : NUMS.indexOf(x.split(' ').pop()!); });
  if (!l.length || l.some((i) => i !== i && l.length > 1)) return undefined; if (l.length === 1 && [0, -1].includes(l[0]) && !/top|bottom/.test(w) && !back) return undefined;      // "the first", "the last" have always been heard, by day where there's one (which.ts)
  return back ? l.map((i) => -1 - i) : l;
}
const MANY = 'a couple(?: of)?|\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten', THINGS = 'lines?|rows?|things?|entry|entries|cards?|deals?|jobs?|leads?|customers?|clients?|contacts?|people|person|tasks?|to ?dos?|bills?|invoices?|appointments?|visits?|messages?|chats?|tickets?|estimates?|orders?';
/** "The first two", "the last one", "the top three in Signed": which places, and out of which ones. */
export interface Spot { at: number[]; of?: string; /** how many he said */ n: number }
export function spot(words: string, nouns: string[] = []): Spot | undefined {
  const names = [...nouns.filter(Boolean).map((x) => x.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length), THINGS].join('|'), w = words.toLowerCase().replace(/[.!?"]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(?:(?:just|only|also|then|now|please|maybe|take|move) )+/, '');
  const m = w.match(new RegExp(`^(?:the |my |those |these )?(?:very )?(?:(${MANY}) )?(first|last|top|bottom)(?: (${MANY}))?(?: (?:${names}|ones?))*(?: (?:of|from) (?:them|those|these|all))?(?: (?:on|in|from|of) (?:the )?(?:list|board|page|screen|row|column|top|bottom))?(?: (?:here|there))?(?: (?:in|from|on|of|at|under|with) (?:the )?(.+))?$`));
  if (!m) { const l = places(w, nouns); return l && l.every((i) => i === i) ? { at: l, n: l.length } : undefined; }
  if (m[4] && /^(?:january|february|march|april|may|june|july|august|september|october|november|december|the month|the year|this|next|last)\b/.test(m[4])) return undefined;
  const said = m[1] ?? m[3], n = !said ? 1 : /couple/.test(said) ? 2 : Number(said) || NUMS.indexOf(said) + 1, back = /last|bottom/.test(m[2]); if (!n) return undefined;
  return { at: Array.from({ length: n }, (_, i) => (back ? i - n : i)), n, ...(m[4] ? { of: m[4].trim() } : {}) };
}
/** "The last one and the first two", "the first two and Klein", "Klein, Weiss and Zwiebel": the parts of one order. Nothing when it's one thing, or when it says something about all of them. */
export function parts(words: string, nouns: string[], /** these words stand on one of them together: "Klein and Sons" */ together: (w: string) => boolean): string[] | undefined {
  if (/;/.test(words)) { const l = words.split(';').map((x) => x.trim()).filter(Boolean); return l.length > 1 && l.some((x) => spot(x, nouns)) ? l.flatMap((x) => (spot(x, nouns) ? [x] : parts(x, nouns, together) ?? [x])) : undefined; }
  if (/\b(?:except|but|besides|other than|apart from|not|without|either|or|between|all|every\w*|both)\b/i.test(words)) return undefined;
  const bits = words.replace(/[\u2018\u2019`]/g, "'").split(/(\s*,\s*(?:and\s+)?(?:also\s+|then\s+)?|\s+(?:and|plus|&|as well as|along with|together with)\s+(?:also\s+|then\s+)?|\s*\.\.\.\s*(?:and\s+)?)/i), out: string[] = []; if (bits.length < 3) return undefined;
  for (let i = 0; i < bits.length; i += 2) { const x = bits[i].trim(), was = out[out.length - 1], own = was && (spot(was, nouns)?.of ?? (spot(was, nouns) ? '' : was)); if (!x) continue; if (own && !spot(x, nouns) && together(`${own}${bits[i - 1]}${x}`.toLowerCase().replace(/\s+/g, ' '))) out[out.length - 1] = `${was}${bits[i - 1]}${x}`; else out.push(x); }
  if (out.length < 2) return undefined; const at = out.map((x) => !!spot(x, nouns)), named = (x: string) => /^(?:(?:the|my) )?(?:(?:mrs?|ms|dr)\.? )?\p{Lu}[\p{L}'.-]*(?: [\p{Lu}\d&][\p{L}'.-]*){0,3}$/u.test(x);
  return at.some(Boolean) ? (out.every((x, i) => at[i] || x.split(' ').length < 8) ? out : undefined) : out.every(named) ? out : undefined;
}
/** The order they stand in on the page, from the first one he sees. */
export function asShown(ids: Set<string>): string[] {
  try {
    const l = [...document.querySelectorAll<HTMLElement>('[data-id]')].filter((e) => ids.has(e.dataset.id!) && e.offsetParent !== null), out: string[] = []; let top = -Infinity; for (let p = l[0]?.parentElement; p; p = p.parentElement) if (p.scrollTop > 0) { top = p.getBoundingClientRect().top; break; }
    for (const e of l) { const r = e.getBoundingClientRect(); if (r.height && r.top + r.height / 2 >= top && !out.includes(e.dataset.id!)) out.push(e.dataset.id!); } return out;
  } catch { return []; }
}
/** The ones at these places. */
export function at<T extends { id: string }>(l: T[], places: number[], told: string[] = [], /** l stands in the page's order already */ sure = false): T[] {
  const by = new Map(l.map((x) => [x.id, x])), seen = sure ? [] : asShown(new Set(by.keys())), out = read.ids.filter((x) => by.has(x)), heard = told.filter((x) => by.has(x)), has = (ids: string[]) => ids.length > 1 && places.every((i) => i !== i || (i < 0 ? -i : i + 1) <= ids.length), ids = [out, seen, heard].find(has), row = ids ? ids.map((x) => by.get(x)!) : l;
  return places.map((i) => (i !== i ? row[Math.floor((row.length - 1) / 2)] : i < 0 ? row[row.length + i] : row[i])).filter((x): x is T => !!x);
}
