/**
 * ONE SHORT LINE AT A TIME (Chaim, Dec 27, 8:58 AM: "It's too much, it's too busy"). Whatever has to be read stands there as one row, and the next one comes when this one is read. Nobody writes shorter for it: a text is cut where one
 * would take a breath. `beats` cuts it, `long` says how long one of them stands (ms), `takes` all of them. The page (versions/quiet) shows them, the visit waits as long as they take.
 */
/** What fits in one row, in letters. A line up to here stands there whole: half of it alone ("Somebody has it.") says nothing to whoever looks up just now (played on Dec 27, 6:33 PM). */ const ROW = 54;
const words = (t: string) => t.split(/\s+/).filter(Boolean).length, up = (t: string) => t.replace(/^(["\u201c]?)([a-z])/, (_, q: string, c: string) => q + c.toUpperCase());
/** Where a sentence may be cut: behind a comma or a colon, or in front of a small word that begins something new. */
const CUT = /,\s+|:\s+|;\s+|\s+(?=(?:and|but|so|because|from|with|without|before|when|where|until|that)\s)/g;
function halves(t: string): string[] {
  if (t.length <= ROW) return [t]; let best = -1, end = -1, off = 1e9; for (const m of t.matchAll(CUT)) { const a = m.index!, b = a + m[0].length, soft = /^\s/.test(m[0]); if (words(t.slice(0, a)) < 3 || words(t.slice(b)) < 3 || /["\u201c][^"\u201d]*$/.test(t.slice(0, a).replace(/["\u201c][^"\u201d]*["\u201d]/g, ''))) continue; const d = Math.abs(a - t.length / 2) + (soft ? 9 : 0); if (d < off) { off = d; best = a; end = b; } }
  if (best < 0) return [t]; const colon = t[best] === ':'; return [...halves(t.slice(0, best) + (colon ? ':' : '')), ...halves(t.slice(end))];
}
/** The rows of a text, in their order. A question stays whole, so that its answers stand beside all of it. */
export function beats(text: string): string[] {
  if (text.includes('\n')) return text.split('\n').map((x) => x.trim()).filter(Boolean); /* cut already */ const l = (text.match(/\S.*?(?:[.!?\u2026]+["\u201d]?(?=\s|$)|$)/g) ?? []).map((x) => x.trim()).filter(Boolean), out: string[] = [];
  for (const s of l) { const was = out[out.length - 1]; /* "Okay." and "Yes or no." don't stand alone */ if (was && was.length + s.length < ROW) { out[out.length - 1] = `${was} ${s}`; continue; } out.push(...(/\?["\u201d]?$/.test(s) && s.length < 74 ? [s] : halves(s).map((x, i, a) => { const y = i ? up(x) : x; return i < a.length - 1 && !/[.!?:]$/.test(y) ? y : y; }))); }
  return out;
}
/** A story told in rows: three of them at most. What only hangs on the row before goes first; what he said himself stays, with its answer. */
export function brief(text: string): string { const l = beats(text), his = l.findIndex((x) => /^You (?:told|said)/.test(x)), own = l.filter((x, i) => !i || !/^(?:With|From|Wherever|And|So that|Because|Until) /.test(x) || i >= his && his > 0); const k = his > 0 ? [l[0], ...l.slice(his, his + (/:$/.test(l[his]) ? 3 : 2))] : own.slice(0, 3); return k.join('\n'); }
export const long = (t: string): number => Math.max(1250, 520 + words(t) * 235);
export const takes = (text: string): number => beats(text).reduce((n, t) => n + long(t), 0);
