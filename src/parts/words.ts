/** "Call it Jobs, not Opportunities": the new word stands everywhere, in one and in many, big and small. */
const ODD: [string, string][] = [['children', 'child'], ['people', 'person'], ['men', 'man'], ['women', 'woman'], ['families', 'family']];
/** "Clients and workers" is one name for two kinds of people: one of them is a person, never a "client or worker". */
const BOTH = / and /;
export const single = (w: string): string => { if (BOTH.test(w)) return w[0] === w[0].toUpperCase() ? 'Person' : 'person'; const odd = ODD.find(([m]) => w.toLowerCase().endsWith(m)); if (odd) { const k = w.length - odd[0].length, s = odd[1]; return w.slice(0, k) + (w[k] === w[k].toUpperCase() ? s[0].toUpperCase() + s.slice(1) : s); } return /ies$/i.test(w) ? w.slice(0, -3) + (w.endsWith('S') ? 'Y' : 'y') : /(ss|x|ch|sh)es$/i.test(w) ? w.slice(0, -2) : /[^s]s$/i.test(w) ? w.slice(0, -1) : w; };
export const plural = (w: string): string => { const odd = ODD.find(([, s]) => w.toLowerCase().endsWith(s)); if (odd) { const k = w.length - odd[1].length, m = odd[0]; return w.slice(0, k) + (w[k] === w[k].toUpperCase() ? m[0].toUpperCase() + m.slice(1) : m); } return /[^aeiou]y$/i.test(w) ? w.slice(0, -1) + 'ies' : /(s|x|ch|sh)$/i.test(w) ? (/[^s]s$/i.test(w) ? w : w + 'es') : w + 's'; };
/** Words of ours that mean the same thing. */
const ALSO: Record<string, string[]> = { opportunities: ['Deals'], contacts: [], conversations: [], appointments: [] };
const big = (s: string) => s.charAt(0).toUpperCase() + s.slice(1), low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

let last: Record<string, string> | null = null, made: ((s: string) => string) | null = null;
export function translate(names: Record<string, string>): ((s: string) => string) | null {
  if (names === last) return made; last = names; const map = new Map<string, string>();
  for (const [from, to] of Object.entries(names)) {
    if (!to || from === to) continue; const many = big(plural(single(from))), his = to.trim(), hisMany = BOTH.test(his) ? big(his) : big(plural(single(his))), hisOne = / /.test(from) && single(from) === from ? big(his) : big(single(his));
    for (const w of [many, ...(ALSO[many.toLowerCase()] ?? [])]) { const one = single(w); for (const [a, b] of [[w, hisMany], [one, hisOne]]) { map.set(a, b); map.set(low(a), low(b)); map.set(a.toUpperCase(), b.toUpperCase()); } }
  }
  if (!map.size) return (made = null);
  // an address stays an address, and "Contact us" is something else
  const re = new RegExp(`(?<![\\w@./-])(an? )?(${[...map.keys()].sort((a, b) => b.length - a.length).join('|')})\\b(?!@|[./-]\\w|\\s+[Uu]s\\b)`, 'g');
  return (made = (s) => s.replace(re, (_, a: string | undefined, w: string) => { const n = map.get(w)!; return (a ? (/^[aeiou]/i.test(n) ? 'an ' : 'a ') : '') + n; }));
}
