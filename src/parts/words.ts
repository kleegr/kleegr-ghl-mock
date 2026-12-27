/** "Call it Jobs, not Opportunities": the new word stands everywhere, in one and in many, big and small. */
const ODD: [string, string][] = [['children', 'child'], ['people', 'person'], ['men', 'man'], ['women', 'woman'], ['families', 'family']];
/** "Clients and workers" is one name for two kinds of people: one of them is a person, never a "client or worker". */
const BOTH = / and /;
export const single = (w: string): string => { if (BOTH.test(w)) return w[0] === w[0].toUpperCase() ? 'Person' : 'person'; const odd = ODD.find(([m]) => w.toLowerCase().endsWith(m)); if (odd) { const k = w.length - odd[0].length, s = odd[1]; return w.slice(0, k) + (w[k] === w[k].toUpperCase() ? s[0].toUpperCase() + s.slice(1) : s); } return /ies$/i.test(w) ? w.slice(0, -3) + (w.endsWith('S') ? 'Y' : 'y') : /(ss|x|ch|sh)es$/i.test(w) ? w.slice(0, -2) : /[^s]s$/i.test(w) ? w.slice(0, -1) : w; };
/** "Payments due": one of them is a payment due. */
const oneOf = (w: string): string => { const [a, ...rest] = w.split(' '); return rest.length && single(w) === w && single(a) !== a ? [single(a), ...rest].join(' ') : single(w); };
export const plural = (w: string): string => { const odd = ODD.find(([, s]) => w.toLowerCase().endsWith(s)); if (odd) { const k = w.length - odd[1].length, m = odd[0]; return w.slice(0, k) + (w[k] === w[k].toUpperCase() ? m[0].toUpperCase() + m.slice(1) : m); } return /[^aeiou]y$/i.test(w) ? w.slice(0, -1) + 'ies' : /(s|x|ch|sh)$/i.test(w) ? (/[^s]s$/i.test(w) ? w : w + 'es') : w + 's'; };
/** Words of ours that mean the same thing. */
const ALSO: Record<string, string[]> = { opportunities: ['Deals'], contacts: [], conversations: [], appointments: [] };
const big = (s: string) => s.charAt(0).toUpperCase() + s.slice(1), low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * Only names change: of pages, menus, columns, buttons, and the same thing meant in a line
 * of ours. Never an address, a field's key, "Contact us", "the people you deal with", "to invoice".
 */
const ADDRESS = /[@{}]|:\/\/|www\.|\w\.(com|org|net|io|example)\b|\/\w+\//;
const DOING = /(^|[^a-z])(to|you|we|they|i|please|will|can|must|don't|and|or|great|good|big|real) $/i, REACH = /^ (us|me|him|her|them|you|your|the|our|by|via|support|info|information|page|form|sales)\b/i;

let last: Record<string, string> | null = null, made: ((s: string) => string) | null = null;
export function translate(names: Record<string, string>): ((s: string) => string) | null {
  if (names === last) return made; last = names; const map = new Map<string, { to: string; one?: 'contact' | 'invoice' | 'deal'; words: boolean }>();
  for (const [from, to] of Object.entries(names)) {
    if (!to || from === to) continue; const his = to.trim(), both = BOTH.test(his), heading = / /.test(from) && single(from) === from, many = heading ? from : big(plural(single(from))), hisMany = heading || both || (/ /.test(his) && oneOf(his) !== his) ? big(his) : big(plural(single(his)));
    for (const w of [many, ...(ALSO[many.toLowerCase()] ?? [])]) {
      const k = single(w).toLowerCase(), one = k === 'contact' || k === 'invoice' || k === 'deal' ? k : undefined;
      // two kinds under one name: one of them is a person, but "Contact type" stays what it is
      for (const [a, b, odd] of [[w, hisMany, k === 'deal' ? one : undefined], ...(heading ? [] : [[single(w), big(oneOf(his)), one]])] as [string, string, typeof one][]) for (const [x, y] of [[a, b], [low(a), low(b)], [a.toUpperCase(), b.toUpperCase()]]) map.set(x, { to: y, one: odd, words: a !== w && (both || / /.test(b)) });
    }
  }
  if (!map.size) return (made = null);
  const re = new RegExp(`(?<![\\w.-])([Aa]n? )?(${[...map.keys()].sort((a, b) => b.length - a.length).join('|')})(?![\\w-]|\\.\\w)`, 'g');
  return (made = (s) => (ADDRESS.test(s) ? s : s.replace(re, (all, a: string | undefined, w: string, at: number) => {
    const n = map.get(w)!, before = s.slice(0, at), after = s.slice(at + all.length);
    if (n.one && !a && (DOING.test(before) || (n.one === 'contact' && REACH.test(after)) || (n.one === 'deal' && /^ with\b/.test(after)))) return all;
    if (n.words && /^ [a-z]/i.test(after) && !/^ (is|was|has|and|or|to|from|in|for|with|that|by|at|on|now|already|here|too|gets|has)\b/.test(after)) return all;   // "Payment due number" is no name
    return (a ? a[0] + (/^[aeiou]/i.test(n.to) ? 'n ' : ' ') : '') + n.to;
  })));
}
