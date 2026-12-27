/**
 * HIS BADGE: name and company off it, read on this device (reads.ts), free. Here is only what comes before the reading (is there something to read at all? make it clear) and after it (which of the lines is his name?).
 * No camera in here, so the checks can feed it: scripts/check-badge.mjs.
 */
/** One line as it was read. `high`: how high its letters are, in points. */
export interface Line { text: string; sure: number; x: number; y: number; w: number; h: number; high: number; words: { text: string; sure: number; h: number }[] }
export interface Gray { p: Uint8Array; w: number; h: number }

/** Out of the camera's colors: only light and dark, the grain smoothed when it's dark, and pulled apart from the darkest to the brightest. */
export function clear(c: Uint8ClampedArray | Uint8Array, w: number, h: number): Gray {
  let g = new Float32Array(w * h), sum = 0; for (let i = 0; i < g.length; i++) sum += g[i] = c[i * 4] * 0.299 + c[i * 4 + 1] * 0.587 + c[i * 4 + 2] * 0.114; const mean = sum / g.length;
  for (let k = mean < 45 ? 2 : mean < 85 ? 1 : 0; k > 0; k--) { const o = new Float32Array(g.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const u = x + a, v = y + b; if (u < 0 || v < 0 || u >= w || v >= h) continue; const m = a && b ? 1 : a || b ? 2 : 4; s += g[v * w + u] * m; n += m; } o[y * w + x] = s / n; } g = o; }
  const many = new Uint32Array(256); for (const v of g) many[Math.min(255, v | 0)]++; let lo = 0, hi = 255, a = 0; for (; lo < 255 && (a += many[lo]) < g.length * 0.02; lo++); a = 0; for (; hi > 0 && (a += many[hi]) < g.length * 0.01; hi--); const by = 255 / Math.max(24, hi - lo), p = new Uint8Array(g.length); for (let i = 0; i < p.length; i++) p[i] = Math.max(0, Math.min(255, (g[i] - lo) * by)); return { p, w, h };
}
/** Bigger, for small letters: they're read best when they're thirty to fifty points high. */
export function bigger({ p, w, h }: Gray, by: number): Gray { const W = Math.round(w * by), H = Math.round(h * by), o = new Uint8Array(W * H); for (let y = 0; y < H; y++) { const v = Math.min(h - 1.001, Math.max(0, (y + 0.5) / by - 0.5)), b = v | 0, f = v - b, b2 = Math.min(h - 1, b + 1); for (let x = 0; x < W; x++) { const u = Math.min(w - 1.001, Math.max(0, (x + 0.5) / by - 0.5)), a = u | 0, e = u - a, a2 = Math.min(w - 1, a + 1); o[y * W + x] = (p[b * w + a] * (1 - e) + p[b * w + a2] * e) * (1 - f) + (p[b2 * w + a] * (1 - e) + p[b2 * w + a2] * e) * f; } } return { p: o, w: W, h: H }; }
/** Half as big. */
const half = ({ p, w, h }: Gray): Gray => { const W = w >> 1, H = h >> 1, o = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * 2 * w + x * 2; o[y * W + x] = (p[i] + p[i + 1] + p[i + w] + p[i + w + 1]) >> 2; } return { p: o, w: W, h: H }; };
interface Box { x: number; y: number; w: number; h: number }
/** Heaps of tiles in which it goes from light to dark and back again and again, as in letters ten to twenty-five points high, side by side in a line. The edge of a tie, a collar, a shoulder: once or twice, no letters. */
function heaps({ p, w, h }: Gray, k: number): (Box & { n: number })[] {
  const TW = 20, TH = 8, W = Math.floor(w / TW), H = Math.floor(h / TH), on = new Uint8Array(W * H), out: (Box & { n: number })[] = [];
  for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) { let n = 0; for (let y = ty * TH; y < (ty + 1) * TH; y += 2) { let was = 0, i = y * w + tx * TW; for (let x = 0; x < TW && i + 2 < p.length; x++, i++) { const d = p[i + 2] - p[i], s = d > 34 ? 1 : d < -34 ? -1 : 0; if (s && s !== was) { n++; was = s; } } } if (n >= 14) on[ty * W + tx] = 1; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!on[y * W + x]) continue; let a = x; while (a > 0 && on[y * W + a - 1]) a--; let b = x; while (b + 1 < W && on[y * W + b + 1]) b++; if (b - a < 1) on[y * W + x] = 0; }
  const of = new Uint8Array(W * H); for (let s = 0; s < on.length; s++) { if (!on[s] || of[s]) continue; const l = [s]; of[s] = 1; let n = 0, a = W, b = H, c = 0, d = 0; while (l.length) { const q = l.pop()!, x = q % W, y = (q / W) | 0; n++; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + 1); d = Math.max(d, y + 1); for (let v = Math.max(0, y - 3); v <= Math.min(H - 1, y + 3); v++) for (let u = Math.max(0, x - 2); u <= Math.min(W - 1, x + 2); u++) { const i = v * W + u; if (on[i] && !of[i]) { of[i] = 1; l.push(i); } } } if (n > 2) out.push({ n, x: a * TW * k, y: b * TH * k, w: (c - a) * TW * k, h: (d - b) * TH * k }); }
  return out;
}
/**
 * Is there something written in it, and where? `n` from 0 (nothing) to 1. A shirt, a tie, a hall behind him: next to nothing. So the reading, which costs a slow screen a second, only runs when it's worth it.
 * Looked at three times, each time half as big: big letters of a badge held up are found as well as the small ones of one that hangs on him.
 */
export function where(g: Gray): Box & { n: number } {
  const g2 = half(g), all = [...heaps(g, 1), ...heaps(g2, 2), ...heaps(half(g2), 4)]; if (!all.length) return { n: 0, x: 0, y: 0, w: g.w, h: g.h }; const top = all.reduce((a, b) => (b.n > a.n ? b : a)); let { x, y } = top, r = top.x + top.w, d = top.y + top.h, n = 0; const left = new Set(all);
  /* the other lines of the same badge: right above, right under it, as wide as about that */ for (let more = true; more; ) { more = false; const bw = r - x, bh = Math.max(d - y, bw * 0.3); for (const o of left) if (o.x < r + bw * 0.4 && o.x + o.w > x - bw * 0.4 && o.y < d + bh * 0.8 && o.y + o.h > y - bh * 0.8 && o.w < bw * 2.6) { left.delete(o); n += o.n; x = Math.min(x, o.x); y = Math.min(y, o.y); r = Math.max(r, o.x + o.w); d = Math.max(d, o.y + o.h); more = true; break; } }
  const mx = 14 + (r - x) * 0.22, my = 14 + Math.max((d - y) * 0.3, (r - x) * 0.34), /* one line alone is his company, and his name stands big over it; or the show's name on top of it all */ flat = r - x > (d - y) * 2.2, up = flat ? 14 + (r - x) * 0.8 : my, down = flat ? 14 + (r - x) * 0.6 : my, X = Math.max(0, x - mx), Y = Math.max(0, y - up); return { n: Math.min(1, n / 14), x: X, y: Y, w: Math.min(g.w, r + mx) - X, h: Math.min(g.h, d + down) - Y };
}
/** Only that part of it. */
export function cut({ p, w }: Gray, b: Box): Gray { const x = Math.round(b.x), y = Math.round(b.y), W = Math.round(b.w), H = Math.round(b.h), o = new Uint8Array(W * H); for (let i = 0; i < H; i++) o.set(p.subarray((y + i) * w + x, (y + i) * w + x + W), i * W); return { p: o, w: W, h: H }; }

const HEAD = /^\W*(?:(?:the )?(?:\w+ ){0,3}(?:expo|show|convention|conference|event|trade ?show)\b.*|(?:exhibitor|visitor|guest|vendor|attendee|speaker|staff|sponsor|press|vip|buyer|member|owner|manager|sales|ceo|president|name|company|booth|hall)s?(?: ?#?\d+)?|hello,?|hi,?|my name is|hello,? my name is|.*\b(?:20[23]\d)\b.*|.*\b(?:www|https?|\.com|\.org|\.net)\b.*|[\d\W]+)\W*$/i;
/** Words that stand in a company's name, and in nobody's own. */
const FIRM = /\b(?:llc|inc|corp|co|ltd|company|group|services?|solutions?|supply|supplies|kitchens?|builders?|building|construction|contract\w*|electric\w*|plumbing|heating|cooling|hvac|hardware|wholesale\w*|distribut\w*|management|property|properties|realty|real estate|insurance|agency|staffing|trucking|transport\w*|logistics|glass|mirror|foods?|bakery|catering|printing|design\w*|studio|media|marketing|consult\w*|account\w*|tax|law|medical|health|care|center|centre|store|shop|market|furniture|floor\w*|paint\w*|roof\w*|windows?|doors?|steel|lumber|imports?|exports?|international|usa|ny|associates|partners|brothers|bros|sons|& ?sons|system|systems|tech\w*|software|digital|security|clean\w*|landscap\w*|auto|motors?|jewel\w*|optical|dental|pharmacy|capital|funding|mortgage|title|bank|financial)\b|&/i;
const nice = (w: string): string => w.replace(/[^\p{L}\p{N}&.,'\u2019\-/ ]/gu, ' ').replace(/\s+/g, ' ').replace(/^[\W_]+|[^\p{L}\p{N}.)]+$/gu, '').trim(), words = (w: string) => w.split(' ').filter(Boolean), good = (l: Line) => (l.words.length ? l.words.filter((x) => x.sure > 0.3 || l.words.length < 3) : []).map((x) => x.text).join(' ') || l.text;
/** ROSEN BUILDERS LLC > Rosen Builders LLC, MCDONALD stays easy: Mcdonald. */
const cased = (w: string): string => (w === w.toUpperCase() ? w.toLowerCase().replace(/(^|[\s\-'\u2019/])(\p{Ll})/gu, (_, a: string, b: string) => a + b.toUpperCase()).replace(/\b(?:Llc|Usa|Ny|Hvac|Ceo|Ii|Iii)\b/g, (x) => x.toUpperCase()) : w);
/** Like somebody's name: one to four words, each begins big, no digits. */ const person = (w: string): boolean => { const l = words(w); return l.length > 0 && l.length < 5 && !/\d/.test(w) && !FIRM.test(w) && l.every((x) => /^\p{Lu}/u.test(x) || x.length < 3) && w.replace(/[^\p{L}]/gu, '').length > 2; };

/** Which line is his name, and which one his company? `sure` from 0 to 1. Empty when nothing on it looks like a name. */
export function nameOf(all: Line[]): { name: string; company: string; sure: number } {
  /* "Weiss Electric" and beside it "Supply": one line with a gap in it */ const lines: Line[] = []; for (const x of [...all].sort((a, b) => a.x - b.x)) { const a = lines.find((y) => Math.abs(y.y + y.h / 2 - x.y - x.h / 2) < Math.min(y.h, x.h) * 0.55 && x.x - (y.x + y.w) < Math.max(y.h, x.h) * 2.2 && x.x - (y.x + y.w) > -x.h && Math.max(y.h, x.h) / Math.min(y.h, x.h) < 1.7); if (a && a.sure > 0.3 && x.sure > 0.3) { const y0 = Math.min(a.y, x.y); Object.assign(a, { text: `${a.text} ${x.text}`, sure: Math.min(a.sure, x.sure), w: x.x + x.w - a.x, h: Math.max(a.y + a.h, x.y + x.h) - y0, y: y0, high: Math.max(a.high, x.high), words: [...a.words, ...x.words] }); } else lines.push({ ...x }); }
  const none = { name: '', company: '', sure: 0 }, l = lines.map((x) => ({ ...x, text: nice(good(x)), high: x.high || x.h })).filter((x) => x.sure > 0.5 && x.text.replace(/[^\p{L}]/gu, '').length > 1 && !HEAD.test(x.text) && (x.text.length > 2 || x.sure > 0.85)).sort((a, b) => a.y - b.y); if (!l.length) return none;
  // "MOSHE" and under it "GREEN", both as big: that's one name
  const rows: typeof l = []; for (const x of l) { const a = rows.at(-1), near = a && x.y - (a.y + a.h) < Math.max(a.high, x.high) * 0.95 && Math.max(a.high, x.high) / Math.min(a.high, x.high) < 1.45 && Math.abs(x.x + x.w / 2 - a.x - a.w / 2) < Math.max(a.w, x.w) * 0.6; if (a && near && words(a.text).length < 3 && words(x.text).length < 3 && person(cased(a.text)) && person(cased(x.text))) rows[rows.length - 1] = { ...a, text: `${a.text} ${x.text}`, sure: Math.min(a.sure, x.sure), h: x.y + x.h - a.y, w: Math.max(a.w, x.w), high: Math.max(a.high, x.high) }; else rows.push(x); }
  const top = Math.max(...rows.map((x) => x.high)), who = rows.map((x) => ({ x, n: (person(cased(x.text)) ? 1 : 0) * (0.35 + 0.65 * (x.high / top)) * (words(x.text).length > 1 ? 1 : 0.7) * x.sure })).sort((a, b) => b.n - a.n)[0]; if (!who || who.n < 0.3) { /* only a company can be read */ const f = rows.filter((x) => FIRM.test(x.text)).sort((a, b) => b.high * b.sure - a.high * a.sure)[0]; return f && f.sure > 0.7 ? { name: '', company: cased(f.text), sure: f.sure * 0.7 } : none; }
  const rest = rows.filter((x) => x !== who.x), firm = rest.map((x) => ({ x, n: x.sure * (FIRM.test(x.text) ? 1.5 : 1) * (x.y > who.x.y ? 1.25 : 1) * Math.min(1, x.high / who.x.high + 0.4) * (words(x.text).length > 1 || x.text.length > 4 ? 1 : 0.4) })).sort((a, b) => b.n - a.n)[0], two = words(who.x.text).length > 1;
  return { name: cased(who.x.text), company: firm && firm.x.sure > 0.6 && firm.n > 0.7 ? cased(firm.x.text) : '', sure: Math.min(1, who.x.sure * (two ? 1 : 0.7)) };
}
/** The same badge read twice: what comes again counts more than what came once. */
export function better<T extends { name: string; company: string; sure: number }>(l: T[]): T | null {
  if (!l.length) return null; const key = (w: string) => w.toLowerCase().replace(/[^a-z]/g, ''), again = (x: T) => l.filter((y) => key(y.name) === key(x.name)).length, firm = (x: T) => (x.company ? l.filter((y) => key(y.company) === key(x.company)).length : 0);
  const a = [...l].sort((x, y) => again(y) + y.sure - again(x) - x.sure)[0], b = [...l].filter((x) => x.company).sort((x, y) => firm(y) + y.sure - firm(x) - x.sure)[0]; return { ...a, company: b?.company ?? a.company, sure: Math.min(0.99, a.sure + (again(a) > 1 ? 0.1 : 0)) };
}
