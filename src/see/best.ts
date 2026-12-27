/**
 * WHICH PICTURES ARE GOOD ONES. Out of many quiet ones the best three to five stay: he smiles, he talks, he looks at the screen; sharp, light enough, his eyes open. All of it is sums over points of the picture, on this device.
 * Nothing in here knows who anybody is. No camera in here, so the checks can feed it (scripts/check-snaps.mjs).
 */
import type { Part } from './camera';

/** What he does on it. */ export type Kind = 'smiles' | 'talks' | 'looks';
/** From the finer look at one face (face.ts), each 0 to 1. Missing: that look isn't there on this device. */ export interface Fine { smile: number; open: number; blink: number; /** How far the head is turned away, 0 = straight at us. */ turned: number }
/** What the picture of his face itself says. */ export interface Plain { /** 0 = washed out, 1 = you count the hairs. */ sharp: number; /** 0 = black or burnt white, 1 = good. */ light: number; /** How bright his face is, 0 to 255: a dark one is lifted (take.ts). */ mean: number }
export interface Marks extends Plain { kind: Kind; /** All of it together, 0 to 1. */ good: number }

/** The face alone, small (about 96 x 96 points, RGBA). */
export function plain(p: Uint8ClampedArray | Uint8Array, w: number, h: number): Plain {
  const g = new Float32Array(w * h); let sum = 0, burnt = 0, black = 0; for (let i = 0; i < g.length; i++) { const v = p[i * 4] * 0.299 + p[i * 4 + 1] * 0.587 + p[i * 4 + 2] * 0.114; g[i] = v; sum += v; if (v > 250) burnt++; if (v < 16) black++; }
  const mean = sum / g.length; let s = 0, q = 0, n = 0, e = 0;
  // the middle of it: his face, not the hall behind his ears
  for (let y = Math.floor(h * 0.18); y < h * 0.86; y++) for (let x = Math.floor(w * 0.2); x < w * 0.8; x++) { const i = y * w + x, l = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]; s += l; q += l * l; e += Math.abs(g[i + 1] - g[i - 1]) + Math.abs(g[i + w] - g[i - w]); n++; }
  const spread = Math.sqrt(Math.max(0, q / n - (s / n) ** 2)), edges = e / n, /** A dark face has small steps between its points without being washed out: against its own light. */ lift = 110 / Math.max(35, mean);
  const sharp = Math.min(1, Math.max(0, (spread * lift - 2) / 14)) * Math.min(1, edges * lift / 7), light = Math.min(1, Math.max(0, (mean - 12) / 55)) * Math.min(1, Math.max(0, (246 - mean) / 40)) * (1 - Math.min(1, burnt / g.length * 3)) * (1 - Math.min(0.7, Math.max(0, black / g.length - 0.4)));
  return { sharp, light, mean };
}
/** `yaw`: from the finder, 0 = looks at us. `speaks`: the microphone hears him right now. `big`: how many points wide his face is in the real picture. */
export function marks(p: Plain, o: { yaw: number; big: number; speaks: boolean; fine?: Fine | null }): Marks {
  const f = o.fine, turned = f ? f.turned : Math.min(1, Math.abs(o.yaw) / 0.9), kind: Kind = f ? (f.smile > 0.42 ? 'smiles' : f.open > 0.2 || (o.speaks && f.open > 0.07) ? 'talks' : 'looks') : o.speaks ? 'talks' : 'looks';
  const eyes = f ? 1 - Math.max(0, (f.blink - (kind === 'smiles' ? 0.62 : 0.45)) / 0.4) : 0.8, front = 1 - Math.max(0, turned - 0.3) * 1.3, size = Math.min(1, o.big / 110), much = !f ? 0.55 : kind === 'smiles' ? 0.6 + 0.4 * f.smile : kind === 'talks' ? /* a mouth wide open like a yawn is no good picture */ 0.85 - Math.max(0, f.open - 0.55) * 0.9 : 0.7;
  const good = Math.max(0, Math.min(1, Math.max(0, eyes) * Math.max(0, front) * (0.35 + 0.65 * p.sharp) * (0.25 + 0.75 * p.light) * (0.4 + 0.6 * size) * much * (p.sharp < 0.12 || p.light < 0.12 ? 0.3 : 1))); return { ...p, kind, good };
}

export interface Has { at: number; kind: Kind; good: number }
/** Never worse than that, not even when there's nothing better. */ export const LEAST = 0.2;
/** So many of each wait on the device while he's there. */ const OF_EACH = 3, /** Two of the same kind closer together than that are the same picture. */ APART = 5000;
/** Is this one worth keeping, and which one goes for it? null = no. */
export function takes<T extends Has>(l: T[], x: Has): { out: T | null } | null {
  if (x.good < LEAST) return null; const same = l.filter((y) => y.kind === x.kind), near = same.find((y) => Math.abs(y.at - x.at) < APART); if (near) return x.good > near.good * 1.06 ? { out: near } : null;
  if (same.length < OF_EACH) return { out: null }; const worst = same.reduce((a, b) => (b.good < a.good ? b : a)); return x.good > worst.good * 1.06 ? { out: worst } : null;
}
/** At the end: the best of each kind first, then what else is good. Three to five; fewer only when there aren't more. In the order they were taken. */
export function chosen<T extends Has>(l: T[], most = 5): T[] {
  const by = [...l].filter((x) => x.good >= LEAST).sort((a, b) => b.good - a.good), out: T[] = []; for (const k of ['smiles', 'talks', 'looks'] as Kind[]) { const x = by.find((y) => y.kind === k); if (x) out.push(x); }
  const top = by[0]?.good ?? 0; for (const x of by) if (!out.includes(x) && out.length < most && (out.length < 3 || x.good > top * 0.7)) out.push(x); return out.sort((a, b) => a.at - b.at);
}

interface Spot { x: number; y: number; w: number; h: number }
/**
 * His part of the camera's picture: head, shoulders and chest, standing. `mine`: who said yes. `others`: everybody else it sees; the edge stays away from them, and when there's no room between them there's no picture.
 * `ratio` = width : height of the whole upright picture.
 */
export function crop(mine: Spot[], others: Spot[], ratio: number): Part | null {
  if (!mine.length) return null; const big = Math.max(...mine.map((p) => p.h)), x0 = Math.max(0, Math.min(...mine.map((p) => p.x - p.w * 0.72))), x1 = Math.min(1, Math.max(...mine.map((p) => p.x + p.w * 0.72))), y0 = Math.min(...mine.map((p) => p.y - p.h * 1.25)), y1 = Math.max(...mine.map((p) => p.y + p.h * 2.6));
  let l = 0, r = 1; for (const o of others) { const a = o.x - o.w * 0.85, b = o.x + o.w * 0.85; if (o.x < (x0 + x1) / 2) l = Math.max(l, b); else r = Math.min(r, a); } if (l > x0 || r < x1 || r - l < x1 - x0) return null;
  const cx = (x0 + x1) / 2; let H = Math.min(1, Math.max(y1 - y0, big * 3.6)), W = Math.min((H * (mine.length > 1 ? 1.15 : 0.78)) / ratio, 1); W = Math.max(W, x1 - x0); const half = Math.min(cx - l, r - cx); if (W / 2 > half && half * 2 >= Math.max(x1 - x0, (H * 0.56) / ratio)) W = half * 2; /* a little narrower, and he stands in the middle of it */ if (W / 2 > half + 1e-9) { /* somebody beside him: narrower, and a little less high with it */ const x = Math.max(l, Math.min(cx - W / 2, r - W)); if (r - l < W) { W = r - l; H = Math.min(H, (W * ratio) / 0.56); return { x: l, y: Math.max(0, Math.min(1 - H, y0)), w: W, h: H }; } return { x, y: Math.max(0, Math.min(1 - H, y0)), w: W, h: H }; }
  return { x: Math.max(0, Math.min(1 - W, cx - W / 2)), y: Math.max(0, Math.min(1 - H, y0)), w: W, h: H };
}
