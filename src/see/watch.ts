/**
 * What the camera's faces mean: somebody walks by, somebody stopped, they stay, they left. Only sums, no camera in here, so the checks can play a whole show day with it (scripts/check-see.mjs).
 * It never knows WHO anybody is: a person is a spot that moves, and forgotten a few seconds after they're out of the picture.
 */
import type { Face } from './engine/net';
import { Walls } from './walls';

export type Sight = { is: 'passing' } | { is: 'came'; many: boolean } | { is: 'stays' } | { is: 'left' };
export interface Eyes { /** -1 the left edge of the glass, 1 the right. */ x: number; /** -1 high, 1 low. */ y: number; /** 0 far, 1 right in front. */ near: number }
/** One person as long as they're in the picture. Places in parts of the picture's width, times in ms. */
export interface One { id: number; x: number; y: number; w: number; h: number; m: number; score: number; front: number; vx: number; trail: { t: number; x: number; y: number; w: number }[]; born: number; seen: number; looks: number; stood: number; waved: boolean; greeted: boolean; old: boolean; /** He talks with it right now: the pictures are of him (snaps.ts). It goes along with the spot, never with a face: whoever is away longer than a moment has it no more, until he says or touches something again. */ his?: boolean }

/** How wide a face is, in parts of the picture's longer side, one meter away. 0.1 = an ordinary camera; a wide one has less. It learns that from fingers on the glass: then his face is an arm away. */
const ARM = 0.62, USUAL = 0.095;
/** So long he stands there before anybody says hello (SHOW and VOICE, Dec 27: two seconds). */ export const STOPS = 2000;
const NEAR = 2.3, HERE = 2.9, FAR = 4.6, STILL = 0.9;
export class Watch {
  all: One[] = []; k: number; /** Pictures of faces, and what only looks like one. */ readonly walls = new Walls(); mirror = false; /** Somebody he greeted, or who touched it, stands there. */ here = false;
  private id = 0; private t = 0; private wave = -1e9; private spoke = -1e9; private last = 0; private gap = 12e3; private asked = 0; private did = false; private busy_ = false; private fits: number[] = []; private spots: { x: number; y: number; w: number; t: number; old: boolean; greeted: boolean; stood: number; his?: boolean }[] = []; /** How high the heads of those stood who stopped here today (`high`), the last forty. */ private tall: number[] = []; private ratio = 0.6;
  constructor(k = USUAL) { this.k = k; }
  /** He's in a talk: no waving, no greeting. They can still leave. Said again and again is as good as once. */
  busy(on: boolean): void { if (on === this.busy_) return; this.busy_ = on; if (on) { this.did = true; this.here = true; this.last = Math.max(this.last, this.t); this.gap = 12e3; } }
  /** A finger on the glass: somebody stands right here, whatever the camera thinks. */
  touched(t: number): void {
    this.did = true; this.gap = 12e3; this.last = t; this.here = true; const big = this.all.filter((p) => t - p.seen < 900 && p.score > 0.6).sort((a, b) => b.w - a.w);
    if (big[0] && (!big[1] || big[1].w < big[0].w * 0.7)) { this.fits.push(big[0].w * ARM); if (this.fits.length > 15) this.fits.shift(); if (this.fits.length > 2) this.k = Math.min(0.2, Math.max(0.04, [...this.fits].sort((a, b) => a - b)[this.fits.length >> 1])); }
  }
  /** ratio: how high the picture is for its width. */
  look(faces: Face[], t: number, ratio = 0.6): Sight[] {
    const dt = Math.min(2, Math.max(0.02, (t - this.t) / 1000)), out: Sight[] = [], left = faces.filter((f) => f.score > 0.4 && (!this.walls.is(f, t, ratio) || /* he talks with it, however still he stands */ this.all.some((p) => p.his && Math.hypot(f.x - p.x, (f.y - p.y) * ratio) < f.w))), long = Math.max(1, ratio); this.t = t; this.ratio = ratio;
    // whose is which: those who stand first, each to the spot where they must be by now
    for (const p of [...this.all].sort((a, b) => (b.stood ? 1 : 0) - (a.stood ? 1 : 0) || b.looks - a.looks)) {
      const ago = (t - p.seen) / 1000, px = p.x + p.vx * Math.min(ago, 0.8), reach = p.stood ? 1 : p.looks < 2 ? 3.4 : 2.2; let best = -1, cost = 1e9;
      left.forEach((f, i) => { const d = Math.hypot(f.x - px, (f.y - p.y) * ratio) / Math.max(f.w, p.w) + Math.abs(Math.log(f.w / p.w)) * 1.6; if (d < cost && d < reach) { cost = d; best = i; } });
      if (best < 0) continue; const f = left.splice(best, 1)[0], s = Math.min(1, 0.55 + ago);
      p.trail.push({ t, x: f.x, y: f.y, w: f.w }); while (p.trail.length > 2 && t - p.trail[0].t > 1500) p.trail.shift();
      const a = p.trail[0], span = (t - a.t) / 1000; p.vx = span > 0.15 ? (f.x - a.x) / span : p.vx;
      p.x = f.x; p.y = f.y; p.w += (f.w - p.w) * s; p.h += (f.h - p.h) * s; p.score += (f.score - p.score) * 0.45; p.front += ((Math.abs(f.yaw) < 0.62 ? 1 : 0) - p.front) * 0.4; p.looks++; p.seen = t;
      const one = p.trail.filter((q) => t - q.t <= 1100), xs = one.map((q) => q.x), ys = one.map((q) => q.y * ratio), wide = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / p.w, whole = t - p.trail[0].t > 800;
      if (whole && wide < STILL) { if (!p.stood) p.stood = one[0].t; } else if (wide > STILL * 1.5) { if (p.stood) this.keep(p); p.stood = 0; p.old = false; }
    }
    for (const f of left) if (f.score > 0.5) this.all.push({ id: ++this.id, x: f.x, y: f.y, w: f.w, h: f.h, m: 9, score: f.score, front: Math.abs(f.yaw) < 0.62 ? 0.5 : 0, vx: 0, trail: [{ t, x: f.x, y: f.y, w: f.w }], born: t, seen: t, looks: 1, stood: 0, waved: false, greeted: false, old: false });
    this.all = this.all.filter((p) => { const stays = t - p.seen < (p.stood ? 2600 : 900); if (!stays && p.stood) this.keep(p); return stays; }); this.spots = this.spots.filter((s) => t - s.t < 20e3);
    // he only turned away, or somebody walked through between them: it's still the one who was standing on that spot
    for (const p of this.all) if (p.stood && !p.greeted && !p.old) { const s = this.spots.find((s) => Math.hypot(s.x - p.x, s.y - p.y) < p.w && Math.abs(Math.log(s.w / p.w)) < 0.3); if (s) { p.old = s.old; p.greeted = s.greeted; p.stood = Math.min(p.stood, s.stood); if (s.his && t - s.t < 6000) { p.his = true; s.his = false; } } }
    for (const p of this.all) p.m = this.k / (p.w / long);
    const now = this.all.filter((p) => p.looks > 1 && p.score > 0.5), close = now.filter((p) => p.m < HERE && !p.old), look = (p: One) => p.score > 0.62 && p.front > 0.55;
    // somebody of the booth who stands there for minutes and wants nothing: he's no visitor, and nobody waits for him to leave
    for (const p of now) if (!p.old && p.greeted && !this.busy_ && p.stood && t - Math.max(p.stood, this.did ? this.last : 0) > 75e3) p.old = true;
    if (close.some((p) => p.stood)) this.last = Math.max(this.last, t);
    if (this.here && t - this.last > (this.busy_ ? 9000 : 5000)) { this.here = false; out.push({ is: 'left' }); if (!this.did) this.gap = Math.min(24e3, this.gap * 1.3); this.did = false; }
    if (this.busy_) { for (const p of close) p.greeted = true; if (close.some((p) => p.stood)) { this.here = true; this.did = true; } return out; }
    const stopped = close.filter((p) => p.stood && t - p.stood > STOPS && p.m < NEAR && look(p));
    if (!this.here && stopped.some((p) => !p.greeted) && t - this.spoke > this.gap) { this.here = true; this.did = false; this.spoke = this.last = t; this.asked = 0; for (const p of close) p.greeted = p.waved = true; out.push({ is: 'came', many: close.filter((p) => p.stood || (p.front > 0.5 && this.slow(p))).length > 1 }); return out; }
    if (this.here) { for (const p of stopped) p.greeted = true; if (!this.did && !this.asked && t - this.spoke > 8000 && stopped.length) { this.asked = t; out.push({ is: 'stays' }); } return out; }
    const by = now.find((p) => !p.waved && !p.old && t - p.born > 250 && ((p.m < FAR && look(p) && t - this.wave > 8000) || (p.m < 3.2 && !p.stood && p.score > 0.55 && t - this.wave > 15000)));
    if (by && t - this.spoke > 5000) { by.waved = true; this.wave = t; out.push({ is: 'passing' }); }
    return out;
  }
  private keep(p: One) { const a = p.trail[0]; this.spots.push({ x: a.x, y: a.y, w: a.w, t: this.t, old: p.old, greeted: p.greeted, stood: p.stood, his: p.his }); }
  // ── for the pictures (snaps.ts) ──
  /** How high a head is over the middle of the camera's picture, counted in face widths (one is about 6 inches): it's the same near and far. */
  private high(p: One): number { return ((0.5 - p.y) * this.ratio) / p.w; }
  /** Much lower than the others: most likely a child. Nobody looks at the face for it, only at how high it is: a good foot under whoever stands beside him, or under those who stopped here before. */
  low(p: One): boolean { const h = this.high(p), near = this.all.filter((o) => o !== p && o.score > 0.5 && o.m < FAR && Math.abs(o.m - p.m) < 1 + p.m * 0.3); if (near.some((o) => this.high(o) - h > 1.9)) return true; const l = [...this.tall].sort((a, b) => a - b); return l.length > 5 && l[l.length >> 1] - h > 2.5; }
  /** Somebody stopped here: how high he is, for `low`. */ counts(): void { for (const p of this.all) if (p.stood && p.m < NEAR && !this.low(p)) { this.tall.push(this.high(p)); if (this.tall.length > 40) this.tall.shift(); } }
  /** He said, wrote or touched something: that's whoever stands nearest and looks. A child is never the one: then it's the grown one with him. false: nobody like that. */
  marks(): boolean { const p = this.all.filter((x) => this.t - x.seen < 1500 && x.score > 0.5 && !x.old && x.m < HERE && (x.front > 0.3 || x.stood) && !this.low(x)).sort((a, b) => a.m - b.m)[0]; if (!p) return false; p.his = true; return true; }
  clears(): void { for (const p of this.all) p.his = false; for (const s of this.spots) s.his = false; }
  /** Whoever talks with it and is seen right now, and everybody else in the picture. */
  sides(): { his: One[]; others: One[] } { const l = this.all.filter((p) => this.t - p.seen < 700); return { his: l.filter((p) => p.his && !this.low(p)), others: l.filter((p) => !p.his || this.low(p)) }; }
  /** Not walking any more, in the last half second. */
  private slow(p: One) { const l = p.trail.filter((q) => this.t - q.t < 700); return l.length > 1 && Math.abs(l[0].x - l[l.length - 1].x) < 0.8 * p.w; }
  /** The one he looks at: who was greeted and stands nearest, else whoever looks over. */
  get one(): One | undefined { const l = this.all.filter((p) => p.looks > 1 && p.score > 0.5 && !p.old && p.m < FAR); const rank = (p: One) => (p.greeted ? 2 : 0) + (p.stood ? 1 : 0) + p.front + 2 / Math.max(0.5, p.m); return l.sort((a, b) => rank(b) - rank(a))[0]; }
  eyes(): Eyes | null { const p = this.one; return p ? { x: (this.mirror ? 1 : -1) * Math.max(-1, Math.min(1, (p.x - 0.5) * 2)), y: Math.max(-1, Math.min(1, (p.y - 0.5) * 2)), near: Math.max(0, Math.min(1, (4.5 - p.m) / 4)) } : null; }
  /** Who stands in front for a picture: near, and not only walking through. */
  group(): One[] { const l = this.all.filter((p) => p.m < HERE && p.score > 0.5 && (p.stood || p.greeted)); return l.length ? l : this.one ? [this.one] : []; }
}
