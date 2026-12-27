/**
 * HIS MOUTH, drawn over whatever clip of him plays, out of the sound of his voice alone (made by ONE, Dec 26, 11:47 PM: demo-system/character/five/one/mouth/READ ME.md; put into the page by BUILD).
 * Every clip comes with a small file: where his face is in each picture of it, and his 45 painted mouths in that clip's light. So he talks while he waves, points or holds the phone.
 */
export interface Face { fps: number; w: number; h: number; cols: number; rows: number; top: number[]; bottom: number[]; left: number[]; right: number[]; /** For every picture of the clip: under his nose, his chin, his left cheek, his right one. */ pts: number[][]; ok: number[] }
export interface Says { open: number; wide: number; round: number; on: boolean }
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** Lays the mouth on. `g` is as big as the clip times `k`. Gives back whether anything was drawn. */
export class Mouth {
  private a = 0; private hold = 9;
  constructor(private p: Face, private i: CanvasImageSource) {}
  draw(g: CanvasRenderingContext2D, t: number, v: Says, dt = 1 / 30, k = 1): boolean {
    const p = this.p, n = p.pts.length, x = n < 2 ? 0 : clamp(t * p.fps, 0, n - 1.001), i = Math.floor(x), f = x - i, A = p.pts[i], B = p.pts[Math.min(n - 1, i + 1)], q = A.map((a, j) => (a + (B[j] - a) * f) * k);
    this.hold = v.on ? 0 : this.hold + dt; const want = this.hold < 0.7 && p.ok[i] ? 1 : 0; if (!p.ok[i]) this.a = 0; /* a hand or a flash is in front */ this.a += Math.max(-dt / 0.22, Math.min(dt / 0.1, want - this.a)); if (this.a <= 0.004) { this.a = 0; return false; }
    const c = Math.round(clamp(v.open * 1.85) * (p.cols - 1)), r = Math.round(clamp(((p.rows - 1) / 2) * (1 - Math.max(0, v.wide) * 0.8 + v.round * 1.4), 0, p.rows - 1));
    g.save(); g.globalAlpha = this.a; const cx = Math.round(p.top[0]);
    for (const [s, d, x0, x1] of [[p.left, 4, 0, cx], [p.right, 6, cx, p.w]] as [number[], number, number, number][]) { // two halves that meet under his nose
      const [ax, ay] = p.top, [bx, by] = p.bottom, [sx, sy] = s, ux = bx - ax, uy = by - ay, wx = sx - ax, wy = sy - ay, D = ux * wy - uy * wx, U = [q[2] - q[0], q[3] - q[1]], W = [q[d] - q[0], q[d + 1] - q[1]];
      const a = (U[0] * wy - W[0] * uy) / D, c2 = (W[0] * ux - U[0] * wx) / D, b = (U[1] * wy - W[1] * uy) / D, d2 = (W[1] * ux - U[1] * wx) / D, e = q[0] - a * ax - c2 * ay, f2 = q[1] - b * ax - d2 * ay;
      g.setTransform(a, b, c2, d2, e, f2); const o = x0 ? 0 : 0.6; g.drawImage(this.i, c * p.w + x0, r * p.h, x1 - x0 + o, p.h, x0, 0, x1 - x0 + o, p.h);
    }
    g.restore(); return true;
  }
}

/** What his mouth does, out of the sound alone: any voice, any words, any language. `hear` about 25 to 60 times a second. */
const N = 512, cos = new Float32Array(N), sin = new Float32Array(N), win = new Float32Array(N), rev = new Uint16Array(N), re = new Float32Array(N), im = new Float32Array(N);
for (let i = 0; i < N; i++) { cos[i] = Math.cos((2 * Math.PI * i) / N); sin[i] = Math.sin((2 * Math.PI * i) / N); win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)); let r = 0; for (let b = 0; b < 9; b++) if ((i >> b) & 1) r |= 1 << (8 - b); rev[i] = r; }
function fft(x: Float32Array): void {
  for (let i = 0; i < N; i++) { re[rev[i]] = x[i] * win[i]; im[rev[i]] = 0; }
  for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, st = N / s; for (let i = 0; i < N; i += s) for (let j = 0; j < h; j++) { const c = cos[j * st], d = -sin[j * st], a = i + j, b = a + h, tr = re[b] * c - im[b] * d, ti = re[b] * d + im[b] * c; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; } }
}
export class Lips {
  private top = 0.02; private o = 0; private w = 0; private r = 0; private quiet = 1; private buf = new Float32Array(N);
  hear(x: Float32Array, rate: number, dt = 1 / 60): Says { // the newest 1024 samples or so; at 48000 every second one is enough
    const step = rate > 30000 ? 2 : 1, hz = rate / step / N, off = Math.max(0, x.length - N * step); for (let i = 0; i < N; i++) this.buf[i] = x[off + i * step] || 0; fft(this.buf);
    const E = (a: number, b: number) => { let s = 0; for (let i = Math.max(1, Math.round(a / hz)); i <= Math.min(N / 2 - 1, Math.round(b / hz)); i++) s += re[i] * re[i] + im[i] * im[i]; return (Math.sqrt(s) / N) * 2; };
    const f1l = E(180, 420), f1h = E(420, 1000), f2l = E(1000, 1700), f2h = E(1700, 3200), s = E(4200, 8200), v = f1l + f1h + f2l + f2h; this.top = Math.max(this.top * Math.exp(-dt / 6), v, 0.012); const l = clamp(v / this.top), on = v > 0.0035 && l > 0.07; this.quiet = on ? 0 : this.quiet + dt;
    let o = 0, w = 0, r = 0; if (on) { const jaw = f1h / (f1l + f1h + 0.0001), front = f2h / (f2l + f2h + 0.0001); o = clamp(l ** 0.62 * (0.3 + 0.95 * jaw)); w = clamp((front - 0.42) * 2.2, -0.3, 1) * (1 - 0.3 * jaw); r = clamp((0.55 - jaw) * 1.5) * clamp((0.5 - front) * 2.4) * 1.3; if (s > v * 0.55) { o = Math.min(o, 0.2); w = Math.max(w, 0.55); r = 0; } }
    const k = (a: number, b: number, u: number, d: number) => a + (b - a) * (1 - Math.exp(-dt / (b > a ? u : d))); this.o = k(this.o, o, 0.03, 0.065); this.w = k(this.w, w, 0.05, 0.08); this.r = k(this.r, clamp(r), 0.05, 0.08); return { open: this.o, wide: this.w, round: this.r, on: this.quiet < 0.22 };
  }
}
