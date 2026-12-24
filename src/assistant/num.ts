/* An amount the way it's said: "$2,400", "38 thousand", "half a million", "twenty-four hundred", "forty five". */
const W: Record<string, number> = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const U: Record<string, number> = { hundred: 100, thousand: 1e3, grand: 1e3, k: 1e3, million: 1e6 };
export function num(v: unknown): number | undefined {
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
  const t = String(v ?? '').toLowerCase().replace(/(\d),(?=\d{3})/g, '$1').replace(/(\d)\s*k\b/g, '$1 k').replace(/[-$,]/g, ' ').replace(/\band a half\b/g, ' ahalf').split(/\s+/).filter(Boolean);
  let all = 0, now: number | undefined, half = false, last = 1, seen = false;
  for (const [i, x] of t.entries()) {
    if (/^\d+(\.\d+)?$/.test(x)) { if (seen && now === undefined && !U[t[i - 1]]) break; now = (now || 0) + Number(x); seen = true; }
    else if (x in W) { const b = t[i - 1]; now = W[x] >= 10 && b in W && W[b] > 0 && W[b] < 20 ? (now || 0) * 100 + W[x] : (now || 0) + W[x]; seen = true; }      // "four fifty" is 450
    else if (x === 'half') half = true;
    else if (x === 'ahalf') { if (t[i + 1] in U) now = (now || 0) + 0.5; else all += last / 2; }
    else if (x in U) { last = U[x]; if (now === undefined) now = half ? 0.5 : 1; else if (half) now *= 0.5; half = false; if (last === 100) now *= 100; else { all += now * last; now = undefined; } seen = true; }
    else if (x === 'and' || x === 'a' || x === 'an' || x === 'dollars' || x === 'bucks' || x === 'about') continue;
    else if (seen) break;
  }
  return seen ? Math.round((all + (now || 0)) * 100) / 100 : undefined;
}
