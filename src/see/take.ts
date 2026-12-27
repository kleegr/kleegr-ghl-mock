/**
 * ONE TRY (snaps.ts says when): one moment of the camera is held still, whoever talks with it is found in it, and only his part of it becomes a picture. Whoever stands beside him stays outside of it; somebody far behind him is made unclear.
 * And his badge: the part under his chin, or what he holds up, goes to the reader (deep.ts). Nothing in here is kept, shown or sent.
 */
import type { Face } from './engine/net';
import { crop, marks, plain, takes } from './best';
import { ALL, light, paint, sizeFor, type Part, type Turn } from './camera';
import { Deep } from './deep';
import { gather, NEAR, strangers } from './picture';
import type { Badge, Shot } from './snaps';
import type { One } from './watch';

export interface From { video: HTMLVideoElement; turn: Turn; /** Upright width and height. */ size: [number, number]; find(l: { p: ArrayBuffer; w: number; h: number; gain: number }[]): Promise<Face[][]>; /** Who talks with it, and everybody else it sees. */ sides(): { his: One[]; others: One[] }; /** He's talking right now, as far as the microphone knows. */ speaks(): boolean }
type Pad = { c: HTMLCanvasElement; x: CanvasRenderingContext2D };
const pads: Record<string, Pad> = {}, pad = (k: string, w: number, h: number): Pad => { const p = (pads[k] ??= (() => { const c = document.createElement('canvas'); return { c, x: c.getContext('2d', { willReadFrequently: true })! }; })()); if (p.c.width !== w || p.c.height !== h) { p.c.width = w; p.c.height = h; } return p; };
/** The canvases lie there empty when nobody is there. */ export const wipes = (): void => { for (const p of Object.values(pads)) { p.c.width = p.c.height = 1; } };

/** This very moment, upright, as big as the camera gives it. */
function still(f: From): Pad { const [u, v] = f.size, s = pad('still', u, v); paint(s.x, f.video, f.video.videoWidth, f.video.videoHeight, f.turn, ALL, u, v); return s; }
/** A part of it, small, for the finder. */
const small = (from: HTMLCanvasElement, q: Part): { p: ArrayBuffer; w: number; h: number; gain: number } => { const W = from.width, H = from.height, [w, h] = sizeFor(q.w * W, q.h * H), s = pad(`f${w}x${h}`, w, h); s.x.drawImage(from, q.x * W, q.y * H, q.w * W, q.h * H, 0, 0, w, h); const d = s.x.getImageData(0, 0, w, h).data; return { p: d.buffer as ArrayBuffer, w, h, gain: light(d).lift }; };
const like = (a: { x: number; y: number; w: number }, b: { x: number; y: number; w: number }, r: number) => Math.hypot(a.x - b.x, (a.y - b.y) * r) / Math.max(a.w, b.w) + Math.abs(Math.log(a.w / b.w));
/** Him and the others, as they stand in the very moment that's held still. null = he can't be found in it for sure. */
async function who(f: From, c: HTMLCanvasElement): Promise<{ his: Face[]; others: { x: number; y: number; w: number; h: number }[]; r: number } | null> {
  const { his, others } = f.sides(); if (!his.length) return null; const r = c.height / c.width, near = [...his].sort((a, b) => b.w - a.w).slice(0, 2), /* with a camera that sees wide his face is small in the whole of it: looked at once more where he stands */ at = near[0], w = Math.min(1, Math.max(0.3, at.w * 5)), h = Math.min(1, w / r), zoom: Part | null = at.w < 0.09 ? { x: Math.max(0, Math.min(1 - w, at.x - w / 2)), y: Math.max(0, Math.min(1 - h, at.y - h / 2)), w, h } : null;
  const [all, close] = await f.find([ALL, ...(zoom ? [zoom] : [])].map((q) => small(c, q))), l = all.filter((x) => x.score > 0.4); if (zoom) for (const x of close ?? []) { const g = { ...x, x: zoom.x + x.x * zoom.w, y: zoom.y + x.y * zoom.h, w: x.w * zoom.w, h: x.h * zoom.h }; if (x.score > 0.45 && !l.some((o) => like(o, g, r) < 0.7)) l.push(g); }
  const mine: Face[] = []; for (const p of near) { const b = l.filter((x) => !mine.includes(x)).map((x) => ({ x, d: like(x, p, r) })).sort((a, b) => a.d - b.d)[0]; if (b && b.d < 0.9) mine.push(b.x); } if (!mine.length || (his.length && like(mine[0], near[0], r) > 0.9)) return null;
  /* somebody it saw a moment ago and can't find right now still stands there */ const rest = l.filter((x) => !mine.includes(x)); return { his: mine, others: [...rest, ...others.filter((o) => !rest.some((x) => like(x, o, r) < 0.9) && !mine.some((x) => like(x, o, r) < 0.6))], r };
}
const jpeg = (c: HTMLCanvasElement, q: number) => new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', q));
const blur = (x: CanvasRenderingContext2D, W: number, H: number, f: Face) => { const fw = f.w * W * 1.7, fh = f.h * H * 2, fx = f.x * W - fw / 2, fy = f.y * H - fh / 2, m = document.createElement('canvas'); m.width = 5; m.height = 6; m.getContext('2d')!.drawImage(x.canvas, fx, fy, fw, fh, 0, 0, 5, 6); x.save(); x.beginPath(); x.ellipse(f.x * W, f.y * H, fw / 2, fh / 2, 0, 0, 7); x.clip(); x.imageSmoothingEnabled = true; x.drawImage(m, fx, fy, fw, fh); x.restore(); };

/** Longest side of a picture that goes into the email. */ const LONG = 1000;
/** For us, why the last one didn't become anything. */ export const last = { why: '', ms: 0, good: 0 };
const nothing = (why: string): null => { last.why = why; return null; };
export async function take(f: From, had: Shot[]): Promise<Shot | null> {
  const t0 = performance.now(), { c } = still(f), W = c.width, H = c.height, at = Date.now(), speaks = f.speaks(), w = await who(f, c); if (!w) return nothing('he isn\u2019t in it'); const him = w.his[0], part = crop(w.his, w.others, W / H); if (!part) return nothing('somebody stands too close to him');
  // his face alone: is it sharp, is there light, does he smile?
  const side = him.w * W * 1.12, f96 = pad('face', 96, 96); f96.x.drawImage(c, him.x * W - side / 2, him.y * H - side / 2, side, side, 0, 0, 96, 96); const p = plain(f96.x.getImageData(0, 0, 96, 96).data, 96, 96), big = side * 1.9, f256 = pad('fine', 256, 256); f256.x.fillRect(0, 0, 256, 256); f256.x.drawImage(c, him.x * W - big / 2, him.y * H - big / 2, big, big, 0, 0, 256, 256);
  const fine = p.sharp < 0.08 || p.light < 0.08 ? null : await Deep.fine(f256.x.getImageData(0, 0, 256, 256).data, 256, 256), m = marks(p, { yaw: him.yaw, big: him.w * W, speaks, fine }), shot = { at, kind: m.kind, good: m.good }; last.good = m.good; if (!takes(had, shot)) return nothing(`not better (${m.kind} ${m.good.toFixed(2)})`);
  // cut out, and looked at once more: who is in it that doesn't belong there?
  const pw = part.w * W, ph = part.h * H, k = Math.min(1, LONG / Math.max(pw, ph)), o = pad('out', Math.round(pw * k), Math.round(ph * k)), OW = o.c.width, OH = o.c.height; o.x.imageSmoothingQuality = 'high'; /* a dark hall */ o.x.filter = p.mean < 85 ? `brightness(${Math.min(2.4, 105 / Math.max(20, p.mean)).toFixed(2)})` : 'none'; o.x.drawImage(c, part.x * W, part.y * H, pw, ph, 0, 0, OW, OH); o.x.filter = 'none';
  const [one, ...parts] = (await f.find([ALL, ...NEAR].map((q) => small(o.c, q)))).map((l) => l.filter((x) => x.score > 0.45)), seen = gather(one, parts), inIt = w.his.map((x) => ({ x: (x.x - part.x) / part.w, y: (x.y - part.y) / part.h, w: x.w / part.w })), r = OH / OW, far = strangers(seen), rest = seen.filter((x) => !inIt.some((y) => like(x, y, r) < 0.9)); if (rest.some((x) => !far.includes(x))) return nothing('somebody else is in it'); for (const x of far) if (rest.includes(x)) blur(o.x, OW, OH, x);
  let blob = await jpeg(o.c, 0.84); if (blob && blob.size > 330_000) blob = await jpeg(o.c, 0.68); last.why = ''; last.ms = Math.round(performance.now() - t0); return blob && { ...shot, blob, w: OW, h: OH };
}

/** Under his chin to his belt, a little to both sides; and what he holds up beside his face. Nobody else's. */
export async function badge(f: From): Promise<Badge | null> {
  const { c } = still(f), W = c.width, H = c.height, w = await who(f, c); if (!w) return null; const h = w.his[0]; let l = Math.max(0, h.x - h.w * 2.1), r = Math.min(1, h.x + h.w * 2.1); for (const o of w.others) if (o.x < h.x) l = Math.max(l, o.x + o.w * 0.9); else r = Math.min(r, o.x - o.w * 0.9); if (r - l < h.w * 1.5) return null;
  const y = Math.max(0, h.y - h.h * 0.7), d = Math.min(1, h.y + h.h * 4.2), pw = (r - l) * W, ph = (d - y) * H, k = Math.min(1, Math.sqrt(1_300_000 / (pw * ph))), p = pad('badge', Math.round(pw * k), Math.round(ph * k)); p.x.imageSmoothingQuality = 'high'; p.x.drawImage(c, l * W, y * H, pw, ph, 0, 0, p.c.width, p.c.height);
  const a = await Deep.read(p.x.getImageData(0, 0, p.c.width, p.c.height).data, p.c.width, p.c.height); if (!a || (!a.name && !a.company && a.words.replace(/[^\p{L}]/gu, '').length < 5)) return null; const sure = a.name ? a.sure : a.company ? Math.min(0.5, a.sure) : 0.1; if (a.name && a.sure < 0.6 && !a.company) return null;
  // the close-up, as big as the camera has it
  const bw = a.at.w / k, bh = a.at.h / k, z = Math.min(2, LONG / Math.max(bw, bh)), o = pad('close', Math.round(bw * z), Math.round(bh * z)); o.x.imageSmoothingQuality = 'high'; o.x.drawImage(c, l * W + a.at.x / k, y * H + a.at.y / k, bw, bh, 0, 0, o.c.width, o.c.height);
  /* as wide as his face or wider, or as high as his chin: nobody wears it there, he holds it up */ const up = a.at.w / k > h.w * W * 1.25 || y * H + (a.at.y + a.at.h * 0.5) / k < (h.y + h.h * 0.75) * H; return { blob: await jpeg(o.c, 0.84), name: a.name, company: a.company, words: a.words, sure, up };
}
