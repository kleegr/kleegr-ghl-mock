/**
 * HIS MOUTH ON A FILM OF HIM (CHARACTER, Dec 26). A film of him has its mouth shut; the real one, moustache to beard, is laid over it here, live, and follows the sound of his voice alone. So he says
 * anything during any film: while he waves, points, holds the phone. Every film has two small files beside it, made beforehand (demo-system/character/five/one/mouth/READ ME.md):
 *   <film>.json = where his face is in every frame, <film>.webp = his 45 mouths in this film's light.
 *   film.show({ src: 'wave.mp4', key: '#00ff00', mouth: { place: 'wave.json', pics: 'wave.webp' } })
 * It's drawn in the same glass and in the same moment as the film's frame, so it can never slide. Costs two small pictures a frame.
 */
import { him } from '@/assistant/him';

export interface Mouth { place: string; pics: string }
/** pts: for every frame the four corners on the film, in its points: under his nose, his chin, left, right. ok: 0 = something is in front of his mouth, or he looks away. */
interface Place { fps: number; w: number; h: number; cols: number; rows: number; top: P; bottom: P; left: P; right: P; pts: number[][]; ok: number[] }
type P = [number, number];
const lim = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** What his mouth does, out of the sound alone: how open, how wide, how round. No words, no language, so it works with every voice. */
const N = 512, C = new Float32Array(N), S = new Float32Array(N), WIN = new Float32Array(N), REV = new Uint16Array(N), re = new Float32Array(N), im = new Float32Array(N);
for (let i = 0; i < N; i++) { C[i] = Math.cos(2 * Math.PI * i / N); S[i] = Math.sin(2 * Math.PI * i / N); WIN[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)); let r = 0; for (let b = 0; b < 9; b++) if (i >> b & 1) r |= 1 << (8 - b); REV[i] = r; }
function fft(x: Float32Array): void { for (let i = 0; i < N; i++) { re[REV[i]] = x[i] * WIN[i]; im[REV[i]] = 0; } for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, st = N / s; for (let i = 0; i < N; i += s) for (let j = 0; j < h; j++) { const c = C[j * st], d = -S[j * st], a = i + j, b = a + h, tr = re[b] * c - im[b] * d, ti = re[b] * d + im[b] * c; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; } } }
class Lips {
  private top = 0.02; private quiet = 1; private buf = new Float32Array(N); open = 0; wide = 0; round = 0; on = false;
  hear(x: Float32Array, rate: number, dt: number): void {
    const step = rate > 30000 ? 2 : 1, hz = rate / step / N, from = Math.max(0, x.length - N * step); for (let i = 0; i < N; i++) this.buf[i] = x[from + i * step] || 0; fft(this.buf);
    const E = (a: number, b: number) => { let s = 0; for (let i = Math.max(1, Math.round(a / hz)); i <= Math.min(N / 2 - 1, Math.round(b / hz)); i++) s += re[i] * re[i] + im[i] * im[i]; return Math.sqrt(s) / N * 2; };
    const f1l = E(180, 420), f1h = E(420, 1000), f2l = E(1000, 1700), f2h = E(1700, 3200), s = E(4200, 8200), v = f1l + f1h + f2l + f2h; this.top = Math.max(this.top * Math.exp(-dt / 6), v, 0.012);
    const l = lim(v / this.top), on = v > 0.0035 && l > 0.07; this.quiet = on ? 0 : this.quiet + dt; this.on = this.quiet < 0.22; let o = 0, w = 0, r = 0;
    if (on) { const jaw = f1h / (f1l + f1h + 1e-4), front = f2h / (f2l + f2h + 1e-4); o = lim(Math.pow(l, 0.62) * (0.3 + 0.95 * jaw)); w = lim((front - 0.42) * 2.2, -0.3) * (1 - 0.3 * jaw); r = lim((0.55 - jaw) * 1.5) * lim((0.5 - front) * 2.4) * 1.3; if (s > v * 0.55) { o = Math.min(o, 0.2); w = Math.max(w, 0.55); r = 0; } }
    const k = (a: number, b: number, up: number, down: number) => a + (b - a) * (1 - Math.exp(-dt / (b > a ? up : down))); this.open = k(this.open, o, 0.03, 0.065); this.wide = k(this.wide, w, 0.05, 0.08); this.round = k(this.round, lim(r), 0.05, 0.08);
  }
}

const VS = 'attribute vec4 q; varying vec2 u; void main(){ u=q.zw; gl_Position=vec4(q.xy,0.,1.); }', FS = 'precision mediump float; varying vec2 u; uniform sampler2D t; uniform float a; void main(){ gl_FragColor=texture2D(t,u)*a; }';
/** Laid over every frame, right after the film's own. `W`,`H`: the whole film's size, `part`: the piece of it that's shown. */
export function mouthOn(g: WebGLRenderingContext, m: Mouth): (second: number, W: number, H: number, part: { x: number; y: number; w: number; h: number }) => void {
  let p: Place | null = null, ready = false, a = 0, hold = 9, last = 0, wave: Float32Array<ArrayBuffer> | null = null; const lips = new Lips(), tex = g.createTexture(), buf = g.createBuffer(), data = new Float32Array(48);
  const sh = (k: number, s: string) => { const x = g.createShader(k)!; g.shaderSource(x, s); g.compileShader(x); return x; }, prog = g.createProgram()!; g.attachShader(prog, sh(g.VERTEX_SHADER, VS)); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FS)); g.bindAttribLocation(prog, 1, 'q'); g.linkProgram(prog); const ua = g.getUniformLocation(prog, 'a');
  void fetch(m.place).then((r) => r.json()).then((j: Place) => { p = j; }).catch(() => undefined); const pic = new Image(); pic.crossOrigin = 'anonymous'; pic.src = m.pics;
  void pic.decode().then(() => { const old = g.getParameter(g.TEXTURE_BINDING_2D) as WebGLTexture; g.bindTexture(g.TEXTURE_2D, tex); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, pic); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); for (const [k, x] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]] as const) g.texParameteri(g.TEXTURE_2D, k, x); g.bindTexture(g.TEXTURE_2D, old); ready = true; }).catch(() => undefined);
  return (second, W, H, part) => {
    const now = performance.now(), dt = lim((now - last) / 1000, 0.001, 0.1); last = now; const ear = him.sound(); if (ear) { if (!wave || wave.length !== ear.fftSize) wave = new Float32Array(ear.fftSize); ear.getFloatTimeDomainData(wave); lips.hear(wave, ear.context.sampleRate, dt); } else { lips.on = false; lips.open *= 0.8; }
    if (!p || !ready) return; const n = p.pts.length, x = lim(second * p.fps, 0, n - 1.001), i = Math.floor(x), f = x - i, A = p.pts[i], B = p.pts[Math.min(n - 1, i + 1)];
    hold = lips.on ? 0 : hold + dt; const want = hold < 0.7 && p.ok[i] ? 1 : 0; if (!p.ok[i]) a = 0; a += lim(want - a, -dt / 0.22, dt / 0.1); if (a <= 0.004) return;
    const col = Math.round(lim(lips.open * 1.55) * (p.cols - 1)), row = Math.round(lim((p.rows - 1) / 2 * (1 - Math.max(0, lips.wide) * 1.15 + lips.round * 1.4), 0, p.rows - 1));
    const at = (j: number): P => [A[j] + (B[j] - A[j]) * f, A[j + 1] + (B[j + 1] - A[j + 1]) * f], T = at(0), D = at(2), cx = p.top[0], aw = p.cols * p.w, ah = p.rows * p.h; let o = 0;
    const put = (sx: number, sy: number, q: P) => { data[o++] = ((q[0] / W - part.x) / part.w) * 2 - 1; data[o++] = 1 - ((q[1] / H - part.y) / part.h) * 2; data[o++] = (col * p!.w + sx) / aw; data[o++] = (row * p!.h + sy) / ah; };
    // two halves that meet under his nose: each one laid flat onto its side of the face, so it goes along when he turns his head
    for (const [side, j, x0, x1] of [[p.left, 4, 0.5, cx], [p.right, 6, cx, p.w - 0.5]] as const) {
      const Q = at(j), ux = p.bottom[0] - cx, uy = p.bottom[1] - p.top[1], wx = side[0] - cx, wy = side[1] - p.top[1], d = ux * wy - uy * wx, to = (sx: number, sy: number): P => { const rx = sx - cx, ry = sy - p!.top[1], s = (rx * wy - ry * wx) / d, t = (ry * ux - rx * uy) / d; return [T[0] + (D[0] - T[0]) * s + (Q[0] - T[0]) * t, T[1] + (D[1] - T[1]) * s + (Q[1] - T[1]) * t]; };
      const y0 = 0.5, y1 = p.h - 0.5, c = [[x0, y0], [x1, y0], [x0, y1], [x0, y1], [x1, y0], [x1, y1]]; for (const [sx, sy] of c) put(sx, sy, to(sx, sy));
    }
    const was = g.getParameter(g.CURRENT_PROGRAM) as WebGLProgram, wasT = g.getParameter(g.TEXTURE_BINDING_2D) as WebGLTexture, wasB = g.getParameter(g.ARRAY_BUFFER_BINDING) as WebGLBuffer;
    g.useProgram(prog); g.uniform1f(ua, a); g.bindTexture(g.TEXTURE_2D, tex); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, data, g.DYNAMIC_DRAW); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 4, g.FLOAT, false, 0, 0); g.enable(g.BLEND); g.blendFuncSeparate(g.ONE, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE_MINUS_SRC_ALPHA); g.drawArrays(g.TRIANGLES, 0, 12);
    g.disable(g.BLEND); g.disableVertexAttribArray(1); g.useProgram(was); g.bindTexture(g.TEXTURE_2D, wasT); g.bindBuffer(g.ARRAY_BUFFER, wasB);
  };
}
