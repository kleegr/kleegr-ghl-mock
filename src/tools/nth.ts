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
/** The order they stand in on the page, from the first one he sees. */
export function asShown(ids: Set<string>): string[] {
  try {
    const l = [...document.querySelectorAll<HTMLElement>('[data-id]')].filter((e) => ids.has(e.dataset.id!) && e.offsetParent !== null), out: string[] = []; let top = -Infinity; for (let p = l[0]?.parentElement; p; p = p.parentElement) if (p.scrollTop > 0) { top = p.getBoundingClientRect().top; break; }
    for (const e of l) { const r = e.getBoundingClientRect(); if (r.height && r.top + r.height / 2 >= top && !out.includes(e.dataset.id!)) out.push(e.dataset.id!); } return out;
  } catch { return []; }
}
/** The ones at these places. */
export function at<T extends { id: string }>(l: T[], places: number[], told: string[] = []): T[] {
  const by = new Map(l.map((x) => [x.id, x])), seen = asShown(new Set(by.keys())), out = read.ids.filter((x) => by.has(x)), heard = told.filter((x) => by.has(x)), has = (ids: string[]) => ids.length > 1 && places.every((i) => i !== i || (i < 0 ? -i : i + 1) <= ids.length), ids = [out, seen, heard].find(has), row = ids ? ids.map((x) => by.get(x)!) : l;
  return places.map((i) => (i !== i ? row[Math.floor((row.length - 1) / 2)] : i < 0 ? row[row.length + i] : row[i])).filter((x): x is T => !!x);
}
