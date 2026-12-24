/** Finds a thing by the words somebody says for it: "the funnel", "marketing", "my reviews". */
const plain = (s: string) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\b(the|a|an|my|our|this|that|these|those|all|of|on|in|for|and|part|thing|page|tab|button|field|column|card|box|section|menu|entry|step|widget|list|window)\b/g, ' ').replace(/\s+/g, ' ').trim();
const root = (w: string) => w.replace(/ies$/, 'y').replace(/(ss|us|is)$/, '$1').replace(/([^s])s$/, '$1');
export const wordsOf = (s: string) => plain(s).split(' ').filter(Boolean).map(root);

/** 0 = nothing to do with each other, 1 = the same words. */
export function alike(a: string, b: string): number {
  const x = wordsOf(a), y = wordsOf(b); if (!x.length || !y.length) return a.trim().toLowerCase() === b.trim().toLowerCase() ? 1 : 0;
  if (x.join(' ') === y.join(' ')) return 1;
  const hit = x.filter((w) => y.some((v) => v === w || (w.length > 4 && v.length > 4 && (v.startsWith(w) || w.startsWith(v))))).length;
  return hit ? (hit / x.length) * 0.6 + (hit / y.length) * 0.3 : 0;
}
export function sameWords<T>(list: T[], words: string, name: (x: T) => string, least = 0.55): T | undefined {
  let best: T | undefined, top = 0; for (const x of list) { const s = alike(words, name(x)); if (s > top) { top = s; best = x; } } return top >= least ? best : undefined;
}
