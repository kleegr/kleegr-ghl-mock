/**
 * THE LIVING LIGHT (Chaim, Dec 27, 12:55 AM, on the first sketch of it: "Okay that's much better. I like it... Maybe we should have better animations"). Nobody's picture: a ball of thousands of points
 * of light with two eyes. It looks at whoever stands there, listens, thinks and talks, flies to the very spot in Kleegr it talks about, circles it, presses it, and comes back.
 *   ball.mount(box)          draws into it, over the whole glass. Fingers go through
 *   ball.place({ x, y, r })  where it lives, in pixels of the glass. It glides there
 *   ball.is                  what it does: 'rest', 'greets', 'listens', 'thinks', 'talks', 'mute'
 *   ball.bursts()            opens for a moment, for joy
 * What it flies to: the one light of the page (canvas/near.ts, Light.tsx draws its fine line). How loud: `talk` and `hear`, asked in every picture. It looks at `look`, or where it likes.
 */
import { real } from '@/frame/eyes';
import { useNear } from '@/canvas/near';
import { FRAGMENT, points, VERTEX } from './paint';
import './light.css';

export type Is = 'rest' | 'greets' | 'listens' | 'thinks' | 'talks' | 'mute';
export interface Spot { x: number; y: number; r: number }
interface Aim { box: [number, number, number, number]; at: number }
/** So many points, the first a quick chip can take; sharper or softer. Each one lighter than the one before. */
const LEVELS = [{ n: 9000, d: 1.5 }, { n: 6000, d: 1.25 }, { n: 4200, d: 1 }, { n: 2600, d: 1 }, { n: 1500, d: 0.75 }], MOST = LEVELS[0].n, RING = 700;
/** The first of them are there this long after it set out (ms): then it may press. */
export const WAY = 380;
const U = ['uRes', 'uC', 'uLook', 'uR', 'uT', 'uSpin', 'uTalk', 'uHear', 'uThink', 'uLag', 'uFlyers', 'uBurst', 'uTap', 'uDot', 'uFade', 'uBox', 'uAt'] as const;

/** On the page we only look at, the whole glass is made smaller: what stands where is measured in its smaller points then. */
const as = (): number => { const h = document.documentElement, w = h.offsetWidth; return (w && real.rect(h).width / w) || 1; };

class Ball {
  is: Is = 'rest'; /** 0 to 1 */ talk: () => number = () => 0; hear: () => number = () => 0; /** Where the one is, -1 to 1 to both sides. null: it looks where it likes. */ look: () => { x: number; y: number } | null = () => null; /** Not to be seen for now. */ hidden = false;
  /** For us: pictures a second, and how many points. */ fps = 60; level = 1; /** It can't be drawn here: the soft ball stands there alone. */ plain = false;
  private box: HTMLElement | null = null; private gl: WebGLRenderingContext | null = null; private u = {} as Record<(typeof U)[number], WebGLUniformLocation | null>; private c: HTMLCanvasElement | null = null; private soft: HTMLElement | null = null; private face: HTMLElement | null = null; private eyes: HTMLElement[] = [];
  private frame = 0; private last = 0; private t0 = 0; private now = { x: 0, y: 0, r: 0 }; private to: Spot = { x: 0, y: 0, r: 0 }; private set = false; private talks = 0; private hears = 0; private whirl = 0; private spin = 0; private fade = 0; private burst = 99; private tap = 99; private taps = 0; private aims: Aim[] = []; private away = false;
  private gaze = { x: 0, y: 0 }; private wander = { x: 0, y: 0, till: 0 }; private blink = 2; private shut = 0; private count = 0; private slow = 0; private since = 0; private finger: { x: number; y: number; t: number } | null = null;

  mount(box: HTMLElement): () => void {
    this.box = box; box.replaceChildren(); const el = (c: string, p: Element = box, tag = 'div') => { const e = document.createElement(tag); e.className = c; p.append(e); return e as HTMLElement; };
    this.soft = el('l6-soft'); this.c = el('l6-points', box, 'canvas') as HTMLCanvasElement; this.face = el('l6-face'); this.eyes = [el('l6-eye', this.face), el('l6-eye', this.face)]; this.eyes.forEach((e) => el('l6-pupil', e));
    this.t0 = performance.now(); this.last = 0; this.fade = 0; this.taps = useNear.getState().taps; try { this.level = Math.max(0, Math.min(LEVELS.length - 1, Number(localStorage.getItem('kl.light') ?? 1))); } catch { /* it looks for itself */ }
    this.plain = !this.start(); const lost = (e: Event) => { e.preventDefault(); this.gl = null; }, back = () => { this.plain = !this.start(); }; this.c.addEventListener('webglcontextlost', lost); this.c.addEventListener('webglcontextrestored', back);
    const size = () => this.size(), seen = (e: PointerEvent) => { const z = as(); this.finger = { x: e.clientX / z, y: e.clientY / z, t: performance.now() }; }; addEventListener('resize', size); addEventListener('pointerdown', seen, true); addEventListener('pointermove', seen, true); this.size();
    this.burst = 0; const step = (t: number) => { this.frame = requestAnimationFrame(step); this.draw(t); }; this.frame = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(this.frame); removeEventListener('resize', size); removeEventListener('pointerdown', seen, true); removeEventListener('pointermove', seen, true); this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); this.gl = null; box.replaceChildren(); this.box = null; this.set = false; };
  }
  place(s: Spot): void { this.to = s; if (!this.set) { this.now = { ...s }; this.set = true; } }
  bursts(): void { if (this.burst > 0.7) this.burst = 0; }
  /** Where it is right now, in pixels of the glass. */ get at(): Spot { return { ...this.now }; }
  /** It's out there, at a spot of the page. */ get out(): boolean { return this.away; }

  private start(): boolean {
    const g = this.c!.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); this.gl = g; if (!g) return false;
    const make = (kind: number, src: string) => { const s = g.createShader(kind)!; g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { console.warn('light', g.getShaderInfoLog(s)); return null; } return s; }, v = make(g.VERTEX_SHADER, VERTEX), f = make(g.FRAGMENT_SHADER, FRAGMENT), p = g.createProgram()!; if (!v || !f) { this.gl = null; return false; }
    g.attachShader(p, v); g.attachShader(p, f); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn('light', g.getProgramInfoLog(p)); this.gl = null; return false; } g.useProgram(p); for (const n of U) this.u[n] = g.getUniformLocation(p, n);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); const at = (n: string, size: number, off: number) => { const a = g.getAttribLocation(p, n); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, size, g.FLOAT, false, 36, off * 4); }; this.fill(); at('aS', 3, 0); at('aR', 4, 3); at('aI', 2, 7); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.clearColor(0, 0, 0, 0); return true;
  }
  private fill(): void { const n = LEVELS[this.level].n; this.gl?.bufferData(this.gl.ARRAY_BUFFER, points(n, Math.round((RING * n) / MOST)), this.gl.STATIC_DRAW); }
  private size(): void { const c = this.c; if (!c) return; const d = Math.min(devicePixelRatio || 1, LEVELS[this.level].d), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }
  /** Too slow for this screen: fewer points. It never goes up again by itself while somebody watches. */
  private paces(dt: number): void {
    this.count++; this.slow += dt; if (this.slow < 1.5) return; this.fps = Math.round(this.count / this.slow); this.count = this.slow = 0; if (document.hidden || performance.now() - this.t0 < 3500 || performance.now() - this.since < 2500 || this.fps >= 48 || this.level >= LEVELS.length - 1) return;
    this.level = Math.min(LEVELS.length - 1, this.level + (this.fps < 28 ? 2 : 1)); this.since = performance.now(); try { localStorage.setItem('kl.light', String(this.level)); } catch { /* only for now */ } this.fill(); this.size();
  }
  /** The page's light went on somewhere, moved with the page, or went out. */
  private aim(t: number): void {
    const l = document.querySelector<HTMLElement>('.sy-light'), on = !!l?.hasAttribute('data-on') && !this.hidden, cur = this.aims[this.aims.length - 1], there = cur && cur.box[2] > 0; if (!on) { if (there) this.push({ box: [0, 0, -1, -1], at: t }); this.away = false; return; }
    const r = real.rect(l!), z = as(), b: Aim['box'] = [r.left / z, r.top / z, r.width / z, r.height / z]; if (r.width < 4) return; this.away = true; if (there && Math.abs(b[0] - cur.box[0]) + Math.abs(b[1] - cur.box[1]) + Math.abs(b[2] - cur.box[2]) + Math.abs(b[3] - cur.box[3]) < 70) { cur.box = b; return; } this.push({ box: b, at: t });
  }
  private push(a: Aim): void { this.aims.push(a); if (this.aims.length > 4) this.aims.shift(); }

  private draw(ms: number): void {
    const dt = Math.min(0.1, this.last ? (ms - this.last) / 1000 : 0.016), t = (ms - this.t0) / 1000, n = this.now, k = (v: number) => 1 - Math.exp(-dt * v); this.last = ms; if (!this.set || !this.box) return; this.paces(dt);
    n.x += (this.to.x - n.x) * k(5); n.y += (this.to.y - n.y) * k(5); n.r += (this.to.r - n.r) * k(5); this.fade += ((this.hidden ? 0 : 1) - this.fade) * k(9); this.burst += dt; this.tap += dt; const s = useNear.getState().taps; if (s !== this.taps) { this.taps = s; this.tap = 0; }
    const loud = this.is === 'talks' || this.is === 'greets' ? Math.min(1, this.talk() * 1.25) : 0, his = this.is === 'listens' ? Math.min(1, 0.16 + this.hear()) : 0; this.talks += (loud - this.talks) * k(loud > this.talks ? 26 : 11); this.hears += (his - this.hears) * k(his > this.hears ? 16 : 6); this.whirl += ((this.is === 'thinks' ? 1 : 0) - this.whirl) * k(4.5); this.spin += dt * (0.34 + 4.2 * this.whirl + 0.9 * this.talks);
    this.aim(t); this.sees(ms, dt, n); const g = this.gl, c = this.c!, d = c.width / innerWidth, hop = this.is === 'greets' ? Math.abs(Math.sin(t * 5.2)) * n.r * 0.07 : 0, y = n.y - hop + Math.sin(t * 1.1) * n.r * 0.025;
    const css = this.soft!.style; css.transform = `translate3d(${n.x}px,${y}px,0) scale(${(n.r / 100) * (1 + 0.1 * this.talks + 0.04 * this.hears)})`; css.opacity = String(this.fade * (1 - 0.45 * this.whirl)); this.face!.style.transform = `translate3d(${n.x + this.gaze.x * n.r * 0.2}px,${y + this.gaze.y * n.r * 0.16}px,0) scale(${n.r / 100})`; this.face!.style.opacity = String(this.fade);
    if (!g) return; const { u } = this, N = LEVELS[this.level].n, F = Math.round(N * 0.17); g.viewport(0, 0, c.width, c.height); g.clear(g.COLOR_BUFFER_BIT); if (this.fade < 0.01) return;
    g.uniform2f(u.uRes, c.width, c.height); g.uniform2f(u.uC, n.x * d, y * d); g.uniform2f(u.uLook, this.gaze.x, this.gaze.y); g.uniform1f(u.uR, n.r * d); g.uniform1f(u.uT, t); g.uniform1f(u.uSpin, this.spin); g.uniform1f(u.uTalk, this.talks); g.uniform1f(u.uHear, this.hears); g.uniform1f(u.uThink, this.whirl); g.uniform1f(u.uFlyers, F); g.uniform1f(u.uBurst, this.burst); g.uniform1f(u.uTap, this.tap); g.uniform1f(u.uFade, this.fade); g.uniform1f(u.uDot, Math.max(2, (this.to.r * d * 3.1) / Math.sqrt(N) * 0.62));
    const box = new Float32Array(16), at = new Float32Array(4).fill(-1); this.aims.forEach((a, i) => { box.set(a.box.map((v) => v * d), i * 4); at[i] = a.at; }); g.uniform4fv(u.uBox, box); g.uniform1fv(u.uAt, at);
    const last = this.aims[this.aims.length - 1]; if (last && t - last.at < 1) for (const lag of [0.09, 0.06, 0.03]) { g.uniform1f(u.uLag, lag); g.drawArrays(g.POINTS, 0, F); } /* what flies leaves a trail */ g.uniform1f(u.uLag, 0); g.drawArrays(g.POINTS, 0, N);
  }
  /** Its eyes: at the spot it shows, at the finger, at whoever stands there, and else now here, now there. */
  private sees(ms: number, dt: number, n: Spot): void {
    const a = this.aims[this.aims.length - 1], f = this.finger && ms - this.finger.t < 2600 ? this.finger : null; let x = 0, y = 0; const at = (px: number, py: number) => { const dx = px - n.x, dy = py - n.y, l = Math.hypot(dx, dy) || 1, q = Math.min(1, l / (n.r * 2.2)); x = (dx / l) * q; y = (dy / l) * q; };
    if (this.is === 'thinks') { x = 0.45 * Math.sin(ms / 420); y = -0.7; } else if (a && a.box[2] > 0) at(a.box[0] + a.box[2] / 2, a.box[1] + a.box[3] / 2); else if (f) at(f.x, f.y);
    else { const e = this.look(); if (e) { x = e.x * 0.8; y = e.y * 0.55; } else if (this.is === 'rest') { if (ms > this.wander.till) this.wander = { x: (Math.random() - 0.5) * 1.5, y: (Math.random() - 0.5) * 0.7, till: ms + 900 + Math.random() * 2200 }; x = this.wander.x; y = this.wander.y; } else y = 0.12; }
    const k = 1 - Math.exp(-dt * 11); this.gaze.x += (x - this.gaze.x) * k; this.gaze.y += (y - this.gaze.y) * k; this.blink -= dt; if (this.blink < 0) { this.shut = 0.15; this.blink = Math.random() < 0.18 ? 0.28 : 2 + Math.random() * 3.6; } this.shut = Math.max(0, this.shut - dt); const wide = this.is === 'listens' ? 1.1 : this.is === 'thinks' ? 0.82 : 1, open = this.shut > 0 ? 0.1 : wide;
    this.eyes.forEach((e) => { e.style.transform = `scaleY(${open})`; (e.firstElementChild as HTMLElement).style.transform = `translate(${this.gaze.x * 7}px,${this.gaze.y * 8}px)`; });
  }
}
export const ball = new Ball();
if (typeof window !== 'undefined') Object.assign(window, { klBall: ball });
