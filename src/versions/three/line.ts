/**
 * THE LIVING LINE (version 3). One line of light from the left edge of the glass to the right one, and it's everything at once: rolled up into a ring with two eyes it looks at whoever stands there, it waves
 * when it talks and when he talks, it draws what it means without lifting the pen (pen.ts), and it opens into the frame out of which Kleegr comes. Plain 2d painting, only the piece of the glass that changed:
 * a slow Android has to follow.
 *   line.mount(box)               over the whole glass, fingers go through
 *   line.to = { x, y, r }         where the ring is at home, in pixels of the glass. It ROLLS there: the line under it is the ground
 *   line.draws('phone', size)     it is that picture until ring() · line.ring() · line.frames(rect)
 *   line.is, talk, hear, look     what it does, how loud, where the one stands
 *   line.sparks(from, to)         a bit of its light runs there
 */
import { drawn, even, LOOP, moves, N, type Dots } from './pen';

export type Is = 'rest' | 'greets' | 'listens' | 'thinks' | 'talks' | 'mute';
export interface Spot { x: number; y: number; r: number }
export interface Rect { x: number; y: number; w: number; h: number }
type Pose = { is: 'ring' } | { is: 'draws'; what: string; size: number } | { is: 'frame'; r: Rect };
type XY = [number, number];
interface Spark { a: XY; b: XY; t: number; ms: number; color: string }

const TURN = 640, RGB = (l: number[][]) => l.map((c) => `rgb(${c.map(Math.round).join()})`), mix = (a: number, b: number, f: number) => a + (b - a) * f, hold = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => x * x * (3 - 2 * x);
/** The logo's own colours, from the left to the right; while he talks it turns to the green of listening. */
const OWN = [[139, 61, 240], [109, 70, 245], [79, 124, 247], [47, 180, 232]], EAR = [[20, 170, 150], [16, 178, 127], [40, 185, 170], [47, 180, 232]];
const INK = '#26215c';

export class Line {
  is: Is = 'rest'; to: Spot = { x: 540, y: 700, r: 200 }; talk: () => number = () => 0; hear: () => number = () => 0; look: () => { x: number; y: number } | null = () => null; hidden = false; /** On a slow screen: no shine, half the pictures. */ calm = false;
  private c: HTMLCanvasElement | null = null; private g: CanvasRenderingContext2D | null = null; private box: HTMLElement | null = null; private frame = 0; private d = 1; private W = 0; private H = 0;
  private now: Spot | null = null; private pose: Pose = { is: 'ring' }; private since = -1e9; private from: Dots = new Float32Array(N * 2); private base: Dots = new Float32Array(N * 2); private at: Dots = new Float32Array(N * 2); private born = 0; private last = 0;
  private a = 0; private h = 0; private ear = 0; private think = 0; private face = 1; private gaze = { x: 0, y: 0 }; private wander = { x: 0, y: 0, till: 0 }; private blink = 1800; private glad = 0; private aim: { x: number; y: number; till: number } | null = null; private hop = -1e9; private dirty: [number, number, number, number] | null = null; private sparksOn: Spark[] = []; private odd = false; private late = 0; private seen = 0; private roll = 0; private opens = false; private ghost: { r: Rect; t: number } | null = null; private swell = 0; /** Till then it doesn't glide, it stands where it's told: Kleegr is there already. */ private jump = 0; private before: Spot | null = null; private low: number | null = null; private marks: [number, number, number, number] | null = null;

  mount(box: HTMLElement): () => void {
    this.box = box; box.textContent = ''; const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; box.append(c); this.c = c; this.g = c.getContext?.('2d') ?? null; this.now = null; this.born = performance.now(); this.size(); addEventListener('resize', this.size); const watch = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (box.clientWidth !== this.W || box.clientHeight !== this.H) this.size(); }) : null; watch?.observe(box);
    const step = (t: number) => { this.frame = requestAnimationFrame(step); this.paint(t); }; if (this.g && typeof requestAnimationFrame === 'function') this.frame = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(this.frame); watch?.disconnect(); removeEventListener('resize', this.size); this.c = this.g = this.box = null; box.textContent = ''; };
  }
  private size = () => { const b = this.box, c = this.c; if (!b || !c) return; this.W = b.clientWidth || innerWidth; this.H = b.clientHeight || innerHeight; this.d = Math.min(globalThis.devicePixelRatio || 1, 2, Math.sqrt(2_600_000 / Math.max(1, this.W * this.H))); c.width = Math.round(this.W * this.d); c.height = Math.round(this.H * this.d); this.dirty = null; };

  // ── what it is ──
  get draws_(): string { return this.pose.is === 'draws' ? this.pose.what : ''; }
  private turns(p: Pose): void { this.swell = 0; this.from.set(this.base); this.opens = this.pose.is === 'frame'; this.pose = p; this.since = performance.now(); }
  ring(): void {
    if (this.pose.is === 'ring') return; const f = this.pose.is === 'frame' ? this.pose.r : null; this.turns({ is: 'ring' });
    // Kleegr stands there now: the frame fades where it is, and the ring swells up out of the ground. Nothing runs across Kleegr
    if (f) { const t = performance.now(); this.ghost = { r: f, t }; this.swell = t; this.jump = t + 800; this.before = { ...this.to }; }
  }
  draws(what: string, size = 2.3): void { if (this.pose.is === 'draws' && this.pose.what === what) return; this.turns({ is: 'draws', what, size }); }
  /** `ground`: where the line lies when Kleegr stands there. It goes down to it while the frame opens. */
  frames(r: Rect, ground?: number): void { this.turns({ is: 'frame', r }); this.low = ground ?? null; }
  /** Out of the frame around Kleegr back into the ring. */
  closes(r: Rect): void { if (!this.now) return; this.pose = { is: 'frame', r }; this.base.set(even(this.shape(performance.now()))); this.turns({ is: 'ring' }); }
  /** It's happy about something: its eyes laugh. */ laughs(ms = 1500): void { this.glad = performance.now() + ms; } hops(): void { this.hop = performance.now(); }
  /** It looks at a place on the glass for a while. */ looks(x: number, y: number, ms = 1800): void { this.aim = { x, y, till: performance.now() + ms }; }
  sparks(a: XY, b: XY, color = '', ms = 380): void { this.sparksOn.push({ a, b, t: performance.now(), ms, color }); }
  /** Where its upper edge is: whatever comes out of it begins there. */ get top(): XY { const n = this.now ?? this.to; return [n.x, n.y - n.r]; } get spot(): Spot { return this.now ?? this.to; }

  private swells(t: number): number { return 0.03 + 0.97 * soft(hold((t - this.swell) / 420)); }

  // ── one picture of it ──
  private shape(t: number): [number, number][] {
    const n = this.now!, y = n.y + n.r, L = -30, R = this.W + 30, p = this.pose; if (p.is === 'ring') { const s = n.r * 2 * (this.swell ? this.swells(t) : 1); return [[L, y], ...LOOP.map(([a, b]): XY => [n.x + a * s, y + b * s]), [R, y]]; }
    if (p.is === 'draws') {
      const { line, wide } = drawn(p.what), s = Math.min(n.r * p.size, (this.W * 0.8) / wide), ms = t - this.since, m = moves(p.what), rings = m === 'rings' ? Math.sin(t / 21) * 0.075 * (ms % 1500 < 900 ? 1 : 0) : m === 'swings' ? Math.sin(ms / 260) * 0.05 * Math.max(0, 1 - ms / 2600) : 0, cos = Math.cos(rings), sin = Math.sin(rings), dx = m === 'drives' ? -(this.W * 0.75) * (1 - soft(hold(ms / 1100))) ** 2 : 0, flat = m === 'turns' ? Math.cos(hold((ms - 700) / 700) * Math.PI * 2) : 1, up = m === 'drives' && ms > 900 ? Math.sin(t / 38) * n.r * 0.008 : 0; this.put = ([a, b]) => { const u = a * flat, v = b; return [n.x + dx + (u * cos - (v + 0.5) * sin) * s, y + up + (u * sin + (v + 0.5) * cos - 0.5) * s]; };
      return [[L, y], [n.x + dx - 1, y], ...line.map(this.put), [n.x + dx + 1, y], [R, y]];
    }
    const { x, y: T, w, h } = p.r, B = T + h, q = Math.min(26, w * 0.03), c = (cx: number, cy: number, a0: number): [number, number][] => Array.from({ length: 7 }, (_, i) => { const a = a0 + (i / 6) * (Math.PI / 2); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
    return [[L, y], [n.x, y], [n.x, B], ...c(x + q, B - q, Math.PI / 2), ...c(x + q, T + q, Math.PI), ...c(x + w - q, T + q, -Math.PI / 2), ...c(x + w - q, B - q, 0), [n.x, B], [n.x, y], [R, y]];
  }
  private put: (p: XY) => XY = (p) => p;

  private paint(t: number): void {
    const g = this.g; if (!g || !this.c) return; this.odd = !this.odd; if (this.calm && this.odd) return; const dt = Math.min(60, t - this.last || 16), f = (ms: number) => 1 - Math.exp(-dt / ms); this.last = t;
    // it can't follow: the shine goes, then half of the pictures
    this.late = mix(this.late, dt, 0.03); if (!this.calm && ++this.seen > 160 && this.late > 30) { this.calm = true; }
    const m = this.now ??= { ...this.to, x: -this.to.r * 2 }, was = m.x; const z = this.to, b0 = this.before; if (t < this.jump && b0) {
      if (z.x === b0.x && z.y === b0.y && z.r === b0.r && t < this.jump - 600) { if (this.swell) this.swell = t; /* the page is on its way: it waits, flat in the line */ } else { if (m.r !== z.r && this.swell) this.swell = t; m.x = z.x; m.y = z.y; m.r = z.r; }
    } else { m.x = mix(m.x, z.x, f(170)); m.y = mix(m.y, this.pose.is === 'frame' && this.low !== null ? this.low - m.r : z.y, f(150)); m.r = mix(m.r, z.r, f(150)); } this.roll += (m.x - was) / Math.max(20, m.r);
    const talks = this.is === 'talks' || this.is === 'greets', hears = this.is === 'listens'; this.a = mix(this.a, talks ? hold(this.talk()) : 0, f(55)); this.h = mix(this.h, hears ? hold(this.hear()) : 0, f(55)); this.ear = mix(this.ear, hears ? 1 : 0, f(240)); this.think = mix(this.think, this.is === 'thinks' ? 1 : 0, f(200)); this.face = mix(this.face, this.pose.is === 'ring' && t - this.since > 260 ? 1 : 0, f(this.pose.is === 'ring' ? 110 : 60));
    this.clean(); if (this.hidden) return;

    // where every point of it is: on its way from what it was to what it is, the change runs along it
    const p = even(this.shape(t)), whole = this.pose.is === 'frame' || this.opens /* into the frame and out of it all of it moves at once */, k = (t - this.since) / TURN, b = this.base, q = this.at, y0 = m.y + m.r, cy = m.y; if (k < 1.02 && !this.swell) for (let i = 0; i < N; i++) { const e = soft(hold(whole ? k * 1.1 : k * 1.6 - (i / N) * 0.6)); b[i * 2] = mix(this.from[i * 2], p[i * 2], e); b[i * 2 + 1] = mix(this.from[i * 2 + 1], p[i * 2 + 1], e); } else b.set(p);
    // it waves: the ground up and down, the ring in and out
    const loud = Math.max(this.a, this.h * 0.9), high = m.r * (0.02 + 0.42 * loud), s = t / 1000, hop = Math.max(0, Math.sin(hold((t - this.hop) / 420) * Math.PI)) * m.r * 0.22; let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
    for (let i = 0; i < N; i++) {
      let x = b[i * 2], y = b[i * 2 + 1]; const up = hold((y0 - y) / (m.r * 0.3)), away = hold((Math.abs(x - m.x) - m.r * 0.5) / (m.r * 1.6)); if (up < 1) y += (1 - up) * away * high * (Math.sin(x / (m.r * 0.62) - s * 7) * 0.6 + Math.sin(x / (m.r * 0.31) + s * 10.5) * 0.3 + Math.sin(x / (m.r * 1.7) - s * 3) * 0.3);
      if (up > 0 && this.pose.is === 'ring') { const an = Math.atan2(y - cy, x - m.x), rr = 1 + up * (loud * (0.04 + 0.034 * Math.sin(an * 2 + s * 7) + 0.024 * Math.sin(an * 3 - s * 9)) /* round and soft: with more waves it looks like a stone */ + 0.008 * Math.sin(an * 2 + s * 2)); x = m.x + (x - m.x) * rr; y = cy + (y - cy) * rr; } y -= hop * up;
      q[i * 2] = x; q[i * 2 + 1] = y; if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y;
    }
    g.setTransform(this.d, 0, 0, this.d, 0, 0); g.lineCap = g.lineJoin = 'round'; const w = this.pose.is === 'frame' ? mix(hold(m.r * 0.078, 11, 24), 8, soft(hold(k))) : hold((this.swell ? Math.min(m.r, 100) : m.r) * 0.078, 6.5, 24), sw = this.swell ? this.swells(t) : 1, my = y0 - m.r * sw /* the middle of the ring, also while it swells */, color = g.createLinearGradient(0, 0, this.W, 0); RGB(OWN.map((c, i) => c.map((v, j) => mix(v, EAR[i][j], this.ear)))).forEach((c, i) => color.addColorStop(i / 3, c));
    // inside of the ring it's light: that's its face
    if (this.face > 0.02) { g.globalAlpha = this.face; const r = m.r * sw * 0.985, in_ = g.createRadialGradient(m.x - r * 0.3, my - r * 0.35, r * 0.1, m.x, my, r); in_.addColorStop(0, '#ffffff'); in_.addColorStop(0.62, '#faf8ff'); in_.addColorStop(1, '#ebe4ff'); g.fillStyle = in_; g.beginPath(); g.arc(m.x, my - hop, r, 0, 7); g.fill(); g.globalAlpha = 1; }
    const go = (a = 0, z = N) => { g.beginPath(); g.moveTo(q[a * 2], q[a * 2 + 1]); for (let i = a + 1; i < z - 1; i++) g.quadraticCurveTo(q[i * 2], q[i * 2 + 1], (q[i * 2] + q[i * 2 + 2]) / 2, (q[i * 2 + 1] + q[i * 2 + 3]) / 2); };
    if (this.ghost) { const { r, t: t0 } = this.ghost, a = 1 - (t - t0) / 320; if (a <= 0) this.ghost = null; else { g.globalAlpha = a; g.strokeStyle = color; g.lineWidth = 11 * a; g.beginPath(); const q = Math.min(26, r.w * 0.03); g.moveTo(r.x + q, r.y); g.arcTo(r.x + r.w, r.y, r.x + r.w, r.y + r.h, q); g.arcTo(r.x + r.w, r.y + r.h, r.x, r.y + r.h, q); g.arcTo(r.x, r.y + r.h, r.x, r.y, q); g.arcTo(r.x, r.y, r.x + r.w, r.y, q); g.closePath(); g.stroke(); g.globalAlpha = 1; x1 = Math.min(x1, r.x); x2 = Math.max(x2, r.x + r.w); y1 = Math.min(y1, r.y); y2 = Math.max(y2, r.y + r.h); } }
    g.strokeStyle = color; go(); if (!this.calm) { g.globalAlpha = 0.045 + 0.03 * loud; for (const z of [1.5, 2, 2.6, 3.3, 4.1, 5]) { g.lineWidth = w * z; g.stroke(); } } g.globalAlpha = 1; g.lineWidth = w; g.stroke();
    // a brighter bit of light runs along it, faster while it thinks
    const run = (n: number, len: number) => { const a = Math.floor(n * (N + len) - len), i0 = Math.max(0, a), i1 = Math.min(N, a + len); if (i1 - i0 < 3) return; g.strokeStyle = '#fff'; g.lineWidth = w * 0.42; g.globalAlpha = 0.8; go(i0, i1); g.stroke(); g.globalAlpha = 1; };
    run((s * mix(0.16, 0.95, this.think)) % 1, 26); if (this.think > 0.3) run((s * 0.95 + 0.5) % 1, 26);
    this.marks = null; this.inside(g, t, k, w, color); if (this.marks) { const [a, b_, c, d_] = this.marks as [number, number, number, number]; x1 = Math.min(x1, a); y1 = Math.min(y1, b_); x2 = Math.max(x2, c); y2 = Math.max(y2, d_); } x1 = Math.min(x1, m.x - m.r * 1.2); x2 = Math.max(x2, m.x + m.r * 1.2); this.eyes(g, t, dt, sw < 1 ? { ...m, r: m.r * sw } : m, my - hop); this.sparky(g, t, w);
    const pad = w * 2.7 + 8; this.dirty = [x1 - pad, Math.min(y1, y0 - m.r * 2.2) - pad - m.r * 0.6, x2 + pad, y2 + pad + m.r * 0.5]; for (const z of this.sparksOn) this.dirty = [Math.min(this.dirty[0], z.a[0] - 90, z.b[0] - 90), Math.min(this.dirty[1], z.a[1] - 90, z.b[1] - 90), Math.max(this.dirty[2], z.a[0] + 90, z.b[0] + 90), Math.max(this.dirty[3], z.a[1] + 90, z.b[1] + 90)];
  }
  private clean(): void { const g = this.g!, r = this.dirty; g.setTransform(this.d, 0, 0, this.d, 0, 0); if (!r) g.clearRect(0, 0, this.W, this.H); else g.clearRect(r[0], r[1], r[2] - r[0], r[3] - r[1]); if (this.hidden) this.dirty = [0, 0, 0, 0]; }

  /** The few marks inside of a picture: right behind the stroke. */
  private inside(g: CanvasRenderingContext2D, t: number, k: number, w: number, color: CanvasGradient): void {
    const p = this.pose; if (p.is !== 'draws' || k < 0.72) return; const { more } = drawn(p.what); more.forEach((l, j) => {
      const f = soft(hold((k - 0.72 - j * 0.16) / 0.42)); if (f <= 0) return; const n = Math.max(2, Math.ceil(l.length * f)), m = l.slice(0, n).map(this.put); for (const [x, y] of m) { const b = this.marks; this.marks = b ? [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)] : [x, y, x, y]; } g.beginPath(); m.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (p.what === 'truck' && j && f === 1) { g.closePath(); g.fillStyle = '#fff'; g.fill(); }
      const beat = p.what === 'phone' ? 0.35 + 0.65 * Math.abs(Math.sin(t / 190 - j)) : 1; g.globalAlpha = beat; g.strokeStyle = color; g.lineWidth = w * 0.9; g.stroke(); if (m.length < 4 && l.length < 4) { g.beginPath(); g.arc(m[0][0], m[0][1], w * 0.6, 0, 7); g.fillStyle = color; g.fill(); } g.globalAlpha = 1; });
  }
  private eyes(g: CanvasRenderingContext2D, t: number, dt: number, m: Spot, cy: number): void {
    // where it looks: at a spot it was told, at the one who stands there, up while it thinks, else round the hall
    let x: number, y: number; const a = this.aim, who = this.look(); if (a && t < a.till) { x = hold((a.x - m.x) / (this.W * 0.42), -1, 1); y = hold((a.y - cy) / (this.H * 0.3), -1, 1); } else if (this.think > 0.5) { x = Math.sin(t / 420) * 0.7; y = -0.85; } else if (who) { x = who.x; y = who.y; } else { const v = this.wander; if (t > v.till) { const calm = this.is === 'rest', r = Math.random(); v.till = t + (calm ? 900 + Math.random() * 1500 : 1400 + Math.random() * 1600); if (calm && r < 0.62) { v.x = r < 0.31 ? -1 : 1; v.y = -0.05 + Math.random() * 0.2; } else { v.x = (Math.random() - 0.5) * 0.3; v.y = 0; } } x = v.x; y = v.y; }
    const f = 1 - Math.exp(-dt / 85); this.gaze.x = mix(this.gaze.x, x, f); this.gaze.y = mix(this.gaze.y, y, f); if (t > this.blink + 150) this.blink = t + 1900 + Math.random() * 3200; const shut = t > this.blink ? Math.sin(hold((t - this.blink) / 150) * Math.PI) : 0; if (this.face < 0.03) return;
    const r = m.r * this.face, gx = this.gaze.x, gy = this.gaze.y, happy = t < this.glad || (this.is === 'greets' && t % 5200 < 1500); g.globalAlpha = hold(this.face * 1.4); g.fillStyle = g.strokeStyle = INK;
    for (const side of [-1, 1]) {
      const ex = m.x + side * r * 0.3 + gx * r * 0.27, ey = cy - r * 0.06 + gy * r * 0.22, k = 1 + side * gx * 0.14 /* the nearer one is a bit bigger */, rx = r * 0.115 * k, ry = r * 0.2 * k * (1 + this.ear * 0.1 + this.a * 0.1);
      if (happy) { g.lineWidth = r * 0.085; g.beginPath(); g.arc(ex, ey + r * 0.09, r * 0.145 * k, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); continue; }
      g.beginPath(); g.ellipse(ex, ey, rx, Math.max(r * 0.022, ry * (1 - shut)), 0, 0, 7); g.fill(); if (shut < 0.5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - rx * 0.28 + gx * rx * 0.2, ey - ry * 0.4, rx * 0.34, 0, 7); g.fill(); g.fillStyle = INK; }
    }
    g.globalAlpha = 1;
  }
  private sparky(g: CanvasRenderingContext2D, t: number, w: number): void {
    this.sparksOn = this.sparksOn.filter((z) => t - z.t < z.ms + 160); for (const z of this.sparksOn) {
      const at = (u: number): XY => { const v = hold(u), c: XY = [(z.a[0] + z.b[0]) / 2 + (z.b[1] - z.a[1]) * 0.1, (z.a[1] + z.b[1]) / 2], i = 1 - v; return [i * i * z.a[0] + 2 * i * v * c[0] + v * v * z.b[0], i * i * z.a[1] + 2 * i * v * c[1] + v * v * z.b[1]]; }, u = soft(hold((t - z.t) / z.ms)), end = hold(1 - (t - z.t - z.ms) / 160); g.strokeStyle = z.color || '#6d3df5';
      for (let j = 0; j < 9; j++) { const a = at(u - j * 0.028), b = at(u - (j + 1) * 0.028); g.globalAlpha = end * (1 - j / 9) * 0.9; g.lineWidth = Math.max(2, w * 1.25 * (1 - j / 10)); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } const [x, y] = at(u); g.globalAlpha = end; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, w * 0.55, 0, 7); g.fill(); g.globalAlpha = 1;
    }
  }
}
export const line = new Line();
if (typeof window !== 'undefined') Object.assign(window, { klLine: line });
