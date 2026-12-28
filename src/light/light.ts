/**
 * THE LIGHT (Chaim, Dec 27): thousands of points of light with two eyes. It looks, listens, talks, flies somewhere and circles it, turns into things, bursts into a page of Kleegr and comes back.
 * What the others call stands in README.md. In here every point knows two places, where it comes from and where it goes, and both may move meanwhile: so anything can be interrupted at any moment without a jump.
 */
import { cut, shuffle, THINGS, words, type Cut, type Move, type Name } from './shapes';
import { paint2D, paintGL, type Eye, type Paint, type Pic } from './gl';
import { read, type Rect } from './read';
import { Loud, type Sound } from './sound';

export type What = Name | (string & {});
export interface Place { x: number; y: number; r: number }
export interface Spot { x: number; y: number; w: number; h: number; r?: number }
export type At = Element | Spot | null | undefined;
export type Mood = 'calm' | 'happy' | 'curious' | 'wow' | 'thinks' | 'sleeps';
const BALL = 0, RING = 1, DUST = 2, SHAPE = 3, SPOT = 4, PAGE = 5, AIR = 6, SPARK = 7;
const TAU = Math.PI * 2, clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x), fract = (x: number) => x - Math.floor(x), ease = (k: number) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), out = (k: number) => 1 - Math.pow(1 - k, 3.2);
const COLORS = [[.50, .14, .93], [.38, .20, .95], [.25, .30, .96], [.14, .43, .94], [.08, .62, .95], [.90, .24, .74]], LEVELS = [[7600, 1.5], [5200, 1.25], [3800, 1], [2500, .8], [1600, .6], [1000, .45]];
/** A number that goes where it should like something with weight. */
class Spring { v = 0; constructor(public x: number, public k = 90, public d = .72, public to = x) {} step(dt: number): number { const n = Math.max(1, Math.ceil(dt / .017)), h = dt / n, c = 2 * this.d * Math.sqrt(this.k); for (let i = 0; i < n; i++) { this.v += ((this.to - this.x) * this.k - this.v * c) * h; this.x += this.v * h; } return this.x; } set(x: number): void { this.x = this.to = x; this.v = 0; } }
interface Box { el: Element | null; x: number; y: number; w: number; h: number; r: number; on: Spring; born: number; speed: number; frame: boolean; tap: number }
interface Form { c: Cut | null; q: Float32Array | null; born: number; on: Spring; x: number; y: number; s: number; yaw: number; pitch: number; ms: Move[]; body: Move; what: string; pic: Pic | null; stay: boolean; size: number }

export interface Options { /** Where its canvas goes, the whole window if nothing is given. */ host?: HTMLElement; /** Most points. */ points?: number; /** For tests. */ paint?: Paint; canvas?: HTMLCanvasElement; make?: (w: number, h: number) => HTMLCanvasElement; size?: () => [number, number]; by?: 'hand'; /** Where something stands, in pixels of its canvas, when the page is made smaller. */ rect?: (e: Element | Range) => Rect; /** Whoever calls draws a line around what it circles himself. */ line?: boolean; /** Where the one stands who's in front of it, -1 to 1. */ who?: () => { x: number; y: number } | null }

export class Light {
  readonly canvas: HTMLCanvasElement; readonly paint: Paint;
  /** Where it lives when it's alone, and where it goes when a page stands open. A place may be an empty box of the page: it fills it. */
  private homeAt: () => Place = () => ({ x: this.W / 2, y: this.H * .44, r: Math.min(this.W * .23, this.H * .15) }); private sideAt: () => Place = () => ({ x: this.W / 2, y: this.H * .86, r: Math.min(this.W * .115, this.H * .075) });
  private W = 1; private H = 1; private N: number; private n: number; private level = 0; private o: Options;
  // every point
  private u: Float32Array; private P: Float32Array; private V: Float32Array; private D: Float32Array; private seed: Float32Array; private mem: Uint8Array;
  private r0: Uint8Array; private r1: Uint8Array; private s0: Uint8Array; private s1: Uint8Array; private q0: Float32Array; private q1: Float32Array; private t0: Float32Array; private du: Float32Array; private sw: Float32Array; private ez: Uint8Array; private c0: Float32Array; private c1: Float32Array; private own: Float32Array; private fade: Float32Array; private at: Float32Array; private rgb: Uint8Array;
  // the ball
  private x = new Spring(0, 46, .78); private y = new Spring(0, 46, .74); private r = new Spring(100, 80, .62); private puff = new Spring(1, 190, .36); private there = new Spring(0, 60, 1); private full = new Spring(1, 40, 1); private lx = new Spring(0, 110, .85); private ly = new Spring(0, 110, .85); private tilt = new Spring(0, 70, .6);
  private back = new Float32Array(3 * 32); private bi = 0; private hist = new Float32Array(64); private heard = new Float32Array(64); private hi = 0; private spin = 0; private hearK = new Spring(0, 40, 1); private thinkK = new Spring(0, 40, 1); private gather = 1;
  private boxes: Box[]; private forms: Form[]; private bx = 0; private fx = 0; private base: { is: 'ball' | 'shape' | 'air'; form: number } = { is: 'air', form: 0 };
  private voice = new Loud(); private ear = new Loud(); private now = 0; private aside = false; private put: (() => Place) | null = null; private spotAt = -1; private run = 0; private held = new Map<Element, Animation>();
  // its face
  private eyes = { lid: new Spring(0, 260, .9), shut: new Spring(0, 1500, 1), low: new Spring(0, 160, .7), arc: new Spring(0, 420, .9), big: new Spring(1, 200, .5), pupil: new Spring(1, 120, .6), on: new Spring(0, 120, .8), x: new Spring(0, 80, .8), y: new Spring(0, 80, .8), s: new Spring(1, 90, .7), odd: new Spring(0, 90, .7), zz: new Spring(0, 60, 1) };
  /** It has a mouth too: one sees from far away that it talks, and that it's glad (src/look). */ mouth = false; private lips = { on: new Spring(0, 90, .9), open: new Spring(0, 620, .62), bow: new Spring(.7, 150, .6), wide: new Spring(1, 190, .6) };
  private mood: Mood = 'calm'; private moodTill = 0; private blinkAt = 1; private blinks = 0; private gaze: At | { x: number; y: number } | 'you' | null = null; private gazeTill = 0; private idleTo = [0, 0]; private idleAt = 0; private face = { on: 1, x: 0, y: 0, s: 1, w: 1 }; private away = 0;
  private raf = 0; private last = 0; private slow = 0; private frames = 0; private spent = 0; private since = 0; private sparkAt = 0; private sparkI = 0; private jobs: { at: number; f: () => void }[] = []; private runNo = 0; private ends: (() => void) | null = null; readonly calm: boolean;
  /** Pictures a second, for our own tests. */ fps = 0;

  constructor(o: Options = {}) {
    this.o = o; this.canvas = o.canvas ?? document.createElement('canvas'); const c = this.canvas; if (!o.canvas) { c.setAttribute('aria-hidden', 'true'); c.dataset.light = ''; c.style.cssText = `position:${o.host ? 'absolute' : 'fixed'};left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:60`; (o.host ?? document.body).appendChild(c); }
    let p: Paint | null = o.paint ?? null; try { p ??= paintGL(c); } catch { p = null; } if (!p) { if (c.parentNode) { const f = c.cloneNode() as HTMLCanvasElement; c.replaceWith(f); (this as { canvas: HTMLCanvasElement }).canvas = f; } p = paint2D(this.canvas); } this.paint = p;
    this.calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nav = typeof navigator === 'undefined' ? null : (navigator as Navigator & { deviceMemory?: number }); this.level = p.name === '2d' || p.name === 'none' ? 5 : p.soft ? 3 : nav && ((nav.deviceMemory ?? 8) <= 3 || (nav.hardwareConcurrency ?? 8) <= 4) ? 2 : nav && (nav.hardwareConcurrency ?? 8) < 8 ? 1 : 0;
    try { const l = Number(localStorage.getItem('kl.light2')); if (localStorage.getItem('kl.light2') !== null && l >= 0 && l < LEVELS.length) this.level = l; } catch { /* it finds out again */ }
    const N = this.N = o.points ?? LEVELS[0][0], f = (k: number) => new Float32Array(N * k); this.n = Math.min(N, LEVELS[this.level][0]);
    this.u = f(3); this.P = f(3); this.V = f(2); this.D = f(3); this.seed = f(4); this.mem = new Uint8Array(N); this.r0 = new Uint8Array(N); this.r1 = new Uint8Array(N); this.s0 = new Uint8Array(N); this.s1 = new Uint8Array(N); this.q0 = f(4); this.q1 = f(4); this.t0 = f(1); this.du = f(1).fill(.001); this.sw = f(1); this.ez = new Uint8Array(N); this.c0 = f(3); this.c1 = f(3); this.own = f(3); this.fade = f(1).fill(1); this.at = f(6); this.rgb = new Uint8Array(N * 4).fill(255);
    const order = shuffle(N);
    for (let i = 0; i < N; i++) {
      const j = order[i], y = 1 - 2 * (j + .5) / N, r = Math.sqrt(1 - y * y), a = j * 2.39996323, deep = i % 7 === 3 ? .35 + .6 * Math.random() : 1; this.u[i * 3] = Math.cos(a) * r * deep; this.u[i * 3 + 1] = y * deep; this.u[i * 3 + 2] = Math.sin(a) * r * deep;
      for (let k = 0; k < 4; k++) this.seed[i * 4 + k] = Math.random(); const m = i % 25; this.mem[i] = m < 4 ? RING : m < 6 ? DUST : BALL;
      // the colors lie on it like on a planet: purple above, blue below, a little pink
      const k = clamp((y + 1) * 2.1 + (Math.random() - .5) * 1.9, 0, 4.99), b = Math.random() < .055 ? 5 : Math.floor(k); this.own.set(COLORS[b], i * 3); this.c0.set(COLORS[b], i * 3); this.c1.set(COLORS[b], i * 3);
      this.r0[i] = this.r1[i] = AIR; this.q1[i * 4] = this.q0[i * 4] = Math.random(); this.q1[i * 4 + 1] = this.q0[i * 4 + 1] = Math.random(); this.q1[i * 4 + 2] = this.q0[i * 4 + 2] = Math.random();
    }
    this.boxes = Array.from({ length: 8 }, () => ({ el: null, x: 0, y: 0, w: 10, h: 10, r: 10, on: new Spring(0, 60, 1), born: 0, speed: .4, frame: false, tap: -9 })); this.forms = Array.from({ length: 4 }, () => ({ c: null, q: null, born: 0, on: new Spring(0, 50, 1), x: 0, y: 0, s: 1, yaw: 0, pitch: 0, ms: [], body: { x: 0, y: 0, turn: 0, size: 1, alpha: 1 }, what: '', pic: null, stay: false, size: 0 }));
    this.measure(); const h = this.homeAt(); this.x.set(h.x); this.y.set(h.y); this.r.set(h.r); for (let i = 0; i < 32; i++) this.back.set([h.x, h.y, h.r], i * 3); for (let i = 0; i < N; i++) { this.goal(i, AIR, 0, this.q1); this.P.set(this.g3, i * 3); }
    if (o.by !== 'hand') { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); }
  }

  // ── what the others call. Everything answers with a promise: true = it stands there, false = something else came in between ──

  /** Who or what it looks at: 'you' (the person), an element, a point on the screen {x, y}, or null, then it looks around by itself. */
  look(at: At | { x: number; y: number } | 'you' = null, seconds = 1e9): void { this.gaze = at; this.gazeTill = this.now + seconds; }
  /** Somebody talks to it. Give it their loudness 0 to 1 every time you have one, or their sound (AnalyserNode) once. false = they're done. */
  listen(s: Sound = true): void { const was = this.ear.on; this.ear.set(s); if (!was && this.ear.on) { this.puff.v -= 1.1; this.look('you'); this.think(false); } }
  /** It talks: its own loudness, or its sound once (him.sound()). false = it's done. */
  talk(s: Sound = true): void { this.voice.set(s); if (this.voice.on) { this.ear.set(null); this.think(false); } }
  /** It's thinking or building: it looks up and turns fast. */
  think(on = true): void { this.thinkK.to = on ? 1 : 0; if (on) { this.ear.set(null); this.feel('thinks', 1e9); } else if (this.mood === 'thinks') this.feel('calm'); }
  feel(m: Mood, seconds = 2.4): void { this.mood = m; this.moodTill = this.now + seconds; if (m === 'happy' || m === 'wow') this.puff.v += m === 'wow' ? 3.4 : 2.2; }
  /** A part of its points flies there and runs around it, and it looks there. null = they come back. `from`: they come out of that place (a word he said) and not out of the ball. */
  point(at: At = null, from: At = null): Promise<boolean> {
    this.runNo++; if (!at) { this.unpoint(); return this.when(.5); } this.wake(); const old = this.spotAt, b = this.box(at, true), k = this.boxes[b]; k.speed = clamp(1000 / (2 * (k.w + k.h) + 1), .16, .6); this.spotAt = b; if (old >= 0) this.boxes[old].on.to = 0; this.look(at instanceof Object && 'getBoundingClientRect' in at ? at : { x: k.x + k.w / 2, y: k.y + k.h / 2 }); this.puff.v += 1.3;
    const want = clamp((k.w + k.h) / 4200, .07, .17), src = from ? this.box(from, false) : -1; let q = 0;
    for (let i = 0; i < this.N; i++) { const was = this.r1[i] === SPOT && old >= 0 && this.s1[i] === old; if (!was && (old >= 0 || this.hash(i) > want || this.r1[i] === PAGE)) continue; const s = this.seed[i * 4 + 1], line = (q++) % 5 < 2; if (src >= 0) this.jump(i, PAGE, src, this.seed[i * 4], .15 + .7 * this.seed[i * 4 + 2]); this.to(i, SPOT, b, line ? this.seed[i * 4] : s * s, (this.seed[i * 4 + 2] - .5) * 2, line ? 1 : 0, i & 1 ? .5 : 0, line ? .24 + .26 * s : .3 * s, line ? .5 : .42, .42 * (k.x + k.w / 2 < this.x.x ? -1 : 1), 0); }
    return this.when(.75);
  }
  /** The spot it circles moved with the page: it stays with it. */
  follow(s: Spot): void { if (this.spotAt >= 0) Object.assign(this.boxes[this.spotAt], { el: null, x: s.x, y: s.y, w: s.w, h: s.h }); }
  /** Somebody presses what it circles: it closes in and springs open. */
  tap(): void { if (this.spotAt >= 0) this.boxes[this.spotAt].tap = this.now; this.puff.v += 1.4; }
  /** It turns into a thing (phone, whatsapp, text, calendar, money, done, star, person, pipeline, automation, mail, reminder, paper), or, with any other words, into those words: a name. */
  become(what: What, o: { /** how high, in pixels */ size?: number; at?: Place | (() => Place); /** the ball isn't left behind as eyes */ words?: boolean } = {}): Promise<boolean> {
    this.wake(); const name = String(what), known = !o.words && Object.prototype.hasOwnProperty.call(THINGS, name) ? THINGS[name as Name] : null; if (o.at) this.go(o.at); this.runNo++; if (this.base.is === 'shape' && this.forms[this.base.form].what === name && !o.size) return this.when(.05);
    const f = this.fx = (this.fx + 1) % this.forms.length, F = this.forms[f], c = this.ready(name, known), was = this.base.is === 'shape' ? this.forms[this.base.form] : null; if (was) was.on.to = 0;
    Object.assign(F, { c, q: c.pts, born: this.now, what: name, stay: true, size: o.size ?? 0 }); F.on.set(0); F.pic = { cut: c, corners: new Float32Array(c.thing.parts.length * 12), alphas: new Float32Array(c.thing.parts.length), on: 0, wipe: 9, shine: -1 }; F.ms = c.thing.parts.map(() => ({ x: 0, y: 0, turn: 0, size: 1, alpha: 1 })); this.base = { is: 'shape', form: f }; this.full.to = 0; this.r.to = this.spotFor().r; this.puff.v -= 2.4;
    const writes = !!c.thing.writes, side = Math.random() < .5 ? -1 : 1;
    for (let i = 0; i < this.N; i++) { if (this.mem[i] === DUST) { if (this.r1[i] !== DUST) this.to(i, DUST, 0, 0, 0, 0, 0, .1, .8, .3, 0); continue; } if (this.r1[i] === PAGE || this.r1[i] === SPOT) continue; const X = c.pts[i * 4], Y = c.pts[i * 4 + 1], s = this.seed[i * 4 + 3], d = writes ? (X / c.wide + .5) * .62 + s * .1 : .02 + .2 * fract(Math.atan2(Y, X) / TAU + .25) + s * .14; this.toShape(i, f, d, writes ? .5 : .58, side * (writes ? .16 : .34)); }
    this.later(writes ? .3 : .42, () => { if (this.base.is !== 'shape' || this.forms[this.base.form] !== F) return; /* something else came meanwhile: it would stay behind for good */ F.on.to = 1; if (!writes) this.puff.v += 1.8; }); return this.when(writes ? 1.25 : .9);
  }
  /** It bursts and becomes this page or piece: the points fly to where its words and pictures are, then it stands there for real. Show the element in the same moment, it stays unseen until the light is there. */
  open(el: Element, o: { /** it stays where it is instead of going aside */ stay?: boolean } = {}): Promise<boolean> {
    this.wake(); this.unpoint(); const no = ++this.runNo; this.look(el, 2.2); this.settle(); if (!o.stay) { this.aside = true; this.put = null; } this.held.get(el)?.cancel(); this.held.delete(el); const slow = this.calm ? .4 : 1;
    try { el.animate([{ opacity: 0, scale: '.965' }, { opacity: 0, scale: '.965', offset: .42 }, { opacity: 1, scale: '1' }], { duration: 1050 * slow, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }); } catch { /* an old screen: it's simply there */ }
    this.bursts(el); return this.when(1.05, no);
  }
  /** Only the flight of it, for a page that comes by itself. */
  bursts(el: Element): void { this.puff.v -= 2.2; this.eyes.big.v += 3; this.settle(); const b = this.box(el, false); this.fly(b, el, 1); this.sweep(); this.later(.16, () => { this.puff.v += 3.4; }); this.later(.70, () => this.melt(b)); }
  /** They go out where they lie, and light up in the ball again. */
  private melt(b: number): void { const B = this.boxes[b]; for (let i = 0; i < this.N; i++) if (this.r1[i] === PAGE && this.s1[i] === b) { this.gone[i] = 1; } B.born = this.now; this.later(.32, () => { for (let i = 0; i < this.N; i++) if (this.gone[i] && this.r1[i] === PAGE) { if (this.base.is === 'shape') { const c = this.forms[this.base.form].c!; this.jump(i, SHAPE, this.base.form, c.pts[i * 4], c.pts[i * 4 + 1]); this.q1.set(c.pts.subarray(i * 4, i * 4 + 4), i * 4); this.q0.set(c.pts.subarray(i * 4, i * 4 + 4), i * 4); this.c1.set(c.rgb.subarray(i * 3, i * 3 + 3), i * 3); this.c0.set(c.rgb.subarray(i * 3, i * 3 + 3), i * 3); } else { this.jump(i, this.mem[i], 0, 0, 0); this.c1.set(this.own.subarray(i * 3, i * 3 + 3), i * 3); this.c0.set(this.own.subarray(i * 3, i * 3 + 3), i * 3); } this.fade[i] = -this.seed[i * 4 + 1] * 1.6; this.gone[i] = 0; } this.dirty = true; }); }
  private gone = new Uint8Array(LEVELS[0][0]);
  /** Only the way back, for a page that goes by itself. */
  returns(el: Element): void { this.settle(); const b = this.box(el, false); this.fly(b, el, 0); this.sweep(); this.later(.1, () => this.land(b, .34)); this.later(.46, () => { this.puff.v += 3; }); }
  /** The page dissolves into light and flies back into it. It holds the element unseen: take it away when the promise answers. */
  close(el: Element): Promise<boolean> {
    this.wake(); this.unpoint(); const no = ++this.runNo; try { this.held.get(el)?.cancel(); this.held.set(el, el.animate([{ opacity: 1, scale: '1' }, { opacity: 0, scale: '.97' }], { duration: 380, easing: 'ease-in', fill: 'forwards' })); } catch { /* gone at once */ }
    this.returns(el); return this.when(.95, no);
  }
  /** A piece gets built: a handful of points flies out, draws it, and it pops up. Many at once are fine. */
  make(el: Element): Promise<boolean> {
    this.wake(); const b = this.box(el, true), k = this.boxes[b], born = this.now; k.speed = .9; try { el.animate([{ opacity: 0, scale: '.86' }, { opacity: 0, scale: '.86', offset: .5 }, { opacity: 1, scale: '1.035', offset: .8 }, { opacity: 1, scale: '1' }], { duration: 760, easing: 'ease-out', fill: 'backwards' }); } catch { /* it's there */ }
    this.look({ x: k.x + k.w / 2, y: k.y + k.h / 2 }, 1.1); this.puff.v += 1.6; const pick = Math.random(), mine: number[] = []; for (let i = 0; i < this.N; i++) { if (this.r1[i] === SPOT || this.r1[i] === PAGE || fract(this.hash(i) + pick) > .085) continue; mine.push(i); this.to(i, SPOT, b, this.seed[i * 4], (this.seed[i * 4 + 2] - .5) * 1.4, 1, 0, .16 * this.seed[i * 4 + 3], .42, .5, 0); }
    this.later(.72, () => { k.on.to = 0; for (const i of mine) if (this.r1[i] === SPOT && this.s1[i] === b && k.born === born) this.toBase(i, .25 * this.seed[i * 4 + 1], .55, -.4); }); return new Promise((r) => this.later(.62, () => r(true)));
  }
  /** A spark runs from one place to the other: a customer on his way, two parts that belong together. */
  send(from: At, to: At, color?: [number, number, number]): Promise<boolean> {
    this.wake(); const a = this.box(from, false), b = this.box(to, true), k = this.boxes[b], born = this.now, pick = Math.random(), mine: number[] = []; k.speed = .8;
    for (let i = 0; i < this.N; i++) { if (this.r1[i] === SPOT || this.r1[i] === PAGE || fract(this.hash(i) + pick) > .035) continue; mine.push(i); const s = this.seed[i * 4 + 1]; this.jump(i, PAGE, a, .5 + (this.seed[i * 4] - .5) * .2, .5 + (s - .5) * .2); this.to(i, SPOT, b, this.seed[i * 4], (this.seed[i * 4 + 2] - .5) * 1.6, 1, 0, .22 * s * s, .62, .22, 0); if (color) this.c1.set(color, i * 3); }
    this.later(1.15, () => { k.on.to = 0; for (const i of mine) if (this.r1[i] === SPOT && this.s1[i] === b && k.born === born) this.toBase(i, .2 * this.seed[i * 4 + 1], .6, .4); }); return new Promise((r) => this.later(.8, () => r(true)));
  }
  /** Everything flies together into the ball: from a thing, from a page, out of the air. Big and alone, unless { aside: true }. */
  home(o: { aside?: boolean } = {}): Promise<boolean> {
    const no = ++this.runNo, air = this.base.is === 'air'; this.aside = !!o.aside; this.put = null; this.unpoint(); this.settle(); this.there.to = 1; for (let i = 0; i < this.N; i++) if (this.r1[i] !== this.mem[i]) this.toBase(i, (air ? .3 : .2) * this.seed[i * 4 + 3], air ? .72 : .6, .45); this.later(air ? .55 : .45, () => { this.puff.v += air ? 4.4 : 2.6; }); this.look('you', 3); return this.when(air ? .95 : .8, no);
  }
  /** It simply stands there, whole, in its place: nothing comes flying together (his design: nothing flies around). */
  stands(): void { ++this.runNo; this.settle(); const h = this.homeAt(); this.x.set(h.x); this.y.set(h.y); this.r.set(h.r); for (let i = 0; i < 32; i++) this.back.set([h.x, h.y, h.r], i * 3); this.there.set(1); this.eyes.on.set(1); for (let i = 0; i < this.N; i++) this.jump(i, this.mem[i], 0, 0, 0); this.fade.fill(1); this.look('you', 3); }
  /** Nobody there: it falls apart and hangs in the air over the whole screen. home() brings it back. */
  air(): Promise<boolean> { const no = ++this.runNo; this.unpoint(); this.settle(); this.base = { is: 'air', form: 0 }; this.there.to = 0; this.puff.v += 4; for (let i = 0; i < this.N; i++) this.to(i, AIR, 0, this.seed[i * 4], this.seed[i * 4 + 1], this.seed[i * 4 + 2], 0, .25 * this.seed[i * 4 + 3], 1.3, .5, 1); return this.when(1.3, no); }
  /** Where it lives: 'home' alone and big, 'side' while a page stands there. An empty element, or x, y and r in pixels. */
  places(p: { home?: Element | Place | (() => Place); side?: Element | Place | (() => Place) }): void { if (p.home) this.homeAt = this.asPlace(p.home); if (p.side) this.sideAt = this.asPlace(p.side); if (this.base.is === 'air' && !this.there.x) { const h = this.where(); this.x.set(h.x); this.y.set(h.y); this.r.set(h.r); } }
  /** It flies there and stays until home() or open(). null = back to its own place. */
  go(p: Element | Place | (() => Place) | null): Promise<boolean> { this.put = p ? this.asPlace(p) : null; return this.when(.7); }
  /** One eye shuts for a moment. */
  wink(): void { this.winkAt = this.now; }
  /** How full it is. */
  swell(k: number): void { this.puff.to = clamp(k, .6, 1.6); }
  /** It comes up to the glass and knocks on it from inside. */
  knock(times = 3): void { this.look('you', 2.4); for (let i = 0; i < times; i++) this.later(i * .26, () => { this.puff.v += 4.6; this.ringAt = this.now; }); }
  /** It was a thing long enough: the ball again. What circles something stays there. */
  again(): void { if (this.base.is !== 'shape') return; this.runNo++; this.settle(); this.sweep(); this.later(.42, () => { this.puff.v += 2.4; }); }
  /** Whatever it is right now, it's the ball again, at once. */
  gathers(): void { this.wake(); this.unpoint(); this.settle(); }
  /** What's still lying around as a thing goes home. */
  private sweep(): void { for (let i = 0; i < this.N; i++) if (this.r1[i] === SHAPE && this.base.is !== 'shape') this.toBase(i, .2 * this.seed[i * 4 + 3], .58, .4); }
  /** A little happy hop. */
  hop(): void { this.y.v -= this.r.x * 5.5; this.feel('happy', 1.6); }
  end(): void { cancelAnimationFrame(this.raf); this.held.forEach((a) => a.cancel()); this.held.clear(); this.paint.end(); this.canvas.remove(); }
  /** For our own tests: how good it draws right now. */
  get state() { return { is: this.base.is, what: this.base.is === 'shape' ? this.forms[this.base.form].what : '', points: this.n, level: this.level, fps: Math.round(this.fps), paint: this.paint.name, x: this.x.x, y: this.y.x, r: this.r.x }; }

  // ── inside ──
  private hash(i: number): number { return fract(this.seed[i * 4 + 3] * 7.13 + .37); }
  private asPlace(p: Element | Place | (() => Place)): () => Place { if (typeof p === 'function') return p; if ('getBoundingClientRect' in p) return () => { const b = this.rect(p); return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: Math.min(b.width, b.height) * .34 }; }; return () => p; }
  private rect(e: Element | Range): Rect { if (this.o.rect) return this.o.rect(e); const r = e.getBoundingClientRect(), o = this.off(); return { left: r.left - o[0], top: r.top - o[1], width: r.width, height: r.height }; }
  private off(): [number, number] { if (!this.o.host) return [0, 0]; const b = this.canvas.getBoundingClientRect(); return [b.left, b.top]; }
  private where(): Place { return this.put ? this.put() : this.aside ? this.sideAt() : this.homeAt(); } private spotFor(): Place { return this.where(); }
  private wake(): void { if (this.base.is === 'air') void this.home({ aside: this.aside }); }
  private settle(): void { if (this.base.is === 'shape') this.forms[this.base.form].on.to = 0; this.base = { is: 'ball', form: 0 }; this.full.to = 1; }
  private unpoint(): void { if (this.spotAt < 0) return; const b = this.spotAt; this.spotAt = -1; this.boxes[b].on.to = 0; this.look('you', 2.5); for (let i = 0; i < this.N; i++) if (this.r1[i] === SPOT && this.s1[i] === b) this.toBase(i, .22 * this.seed[i * 4 + 1], .55, -.4); }
  private later(s: number, f: () => void): void { this.jobs.push({ at: this.now + s, f }); }
  private when(s: number, no = this.runNo): Promise<boolean> { return new Promise((r) => this.later(s, () => r(no === this.runNo))); }
  private kept = new Map<string, Cut>();
  private ready(name: string, known: (() => ReturnType<typeof words>) | null): Cut { if (this.paint.name === 'none') return { pts: new Float32Array(this.N * 4), rgb: new Float32Array(this.N * 3), n: this.N, sheet: this.canvas, cols: 1, rows: 1, wide: 1, thing: known ? known() : words(name) }; let c = this.kept.get(name); if (!c) { c = cut(known ? known() : words(name), this.N, this.o.make); this.kept.set(name, c); if (this.kept.size > 24) this.kept.delete(this.kept.keys().next().value!); } return c; }
  /** Draws the things before they're needed, one at a time, so that nothing ever waits. */
  prepare(list: string[] = Object.keys(THINGS)): void { const l = [...list], one = () => { const w = l.shift(); if (!w) return; this.ready(w, Object.prototype.hasOwnProperty.call(THINGS, w) ? THINGS[w as Name] : null); setTimeout(one, 60); }; setTimeout(one, 60); }
  private box(at: At, frame: boolean): number { let b = this.bx; for (let k = 0; k < 8; k++) { b = this.bx = (this.bx + 1) % 8; if (b !== this.spotAt && this.now - this.boxes[b].born > 2.2) break; } const B = this.boxes[b], el = at && 'getBoundingClientRect' in at ? at : null; B.el = el; B.born = this.now; B.on.set(0); B.on.to = frame ? 1 : 0; B.frame = frame && this.o.line !== false; B.tap = -9; B.r = 12; if (el) { try { B.r = Math.max(6, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 8); } catch { B.r = 10; } this.measureBox(B); } else if (at) Object.assign(B, { x: (at as Spot).x, y: (at as Spot).y, w: (at as Spot).w, h: (at as Spot).h, r: (at as Spot).r ?? 12 }); return b; }
  private measureBox(B: Box): void { if (!B.el) return; if (!B.el.isConnected) { B.el = null; return; } const r = this.rect(B.el); if (r.width || r.height) { B.x = r.left; B.y = r.top; B.w = r.width; B.h = r.height; } }

  /** A point gets a new goal. Where it is right now is where it starts. */
  private to(i: number, role: number, slot: number, a: number, b: number, c: number, d: number, wait: number, dur: number, swirl: number, ez: number): void {
    const q = i * 4, k = i * 3, e = this.k(i); if (this.calm) { swirl = 0; }
    // from now on the old goal is the last one, and what's missing to it melts away
    if (e < 1) { this.goal(i, this.r1[i], this.s1[i], this.q1); this.D[k] = this.P[k] - this.g[0]; this.D[k + 1] = this.P[k + 1] - this.g[1]; this.D[k + 2] = this.P[k + 2] - this.g[2]; for (let j = 0; j < 3; j++) this.c0[k + j] += (this.c1[k + j] - this.c0[k + j]) * e; } else { this.c0[k] = this.c1[k]; this.c0[k + 1] = this.c1[k + 1]; this.c0[k + 2] = this.c1[k + 2]; }
    this.r0[i] = this.r1[i]; this.s0[i] = this.s1[i]; for (let j = 0; j < 4; j++) this.q0[q + j] = this.q1[q + j];
    this.r1[i] = role; this.s1[i] = slot; this.q1[q] = a; this.q1[q + 1] = b; this.q1[q + 2] = c; this.q1[q + 3] = d; this.t0[i] = this.now + wait; this.du[i] = dur; this.sw[i] = swirl; this.ez[i] = ez; if (role !== SHAPE && role !== PAGE) for (let j = 0; j < 3; j++) this.c1[k + j] = this.own[k + j];
  }
  /** Put somewhere at once, unseen, and lit up there. */
  private jump(i: number, role: number, slot: number, a: number, b: number): void { const q = i * 4; this.r0[i] = this.r1[i] = role; this.s0[i] = this.s1[i] = slot; this.q0[q] = this.q1[q] = a; this.q0[q + 1] = this.q1[q + 1] = b; this.t0[i] = -9; this.du[i] = .001; this.D.fill(0, i * 3, i * 3 + 3); this.goal(i, role, slot, this.q1); this.P.set(this.g3, i * 3); this.V[i * 2] = this.V[i * 2 + 1] = 0; this.fade[i] = 0; }
  private toShape(i: number, f: number, wait: number, dur: number, swirl: number): void { const c = this.forms[f].c!, q = i * 4; this.to(i, SHAPE, f, c.pts[q], c.pts[q + 1], c.pts[q + 2], c.pts[q + 3], wait, dur, swirl, 0); this.c1.set(c.rgb.subarray(i * 3, i * 3 + 3), i * 3); }
  private toBase(i: number, wait: number, dur: number, swirl: number): void { if (this.base.is === 'shape' && this.mem[i] !== DUST) this.toShape(i, this.base.form, wait, dur, swirl); else if (this.base.is === 'air') this.to(i, AIR, 0, this.seed[i * 4], this.seed[i * 4 + 1], this.seed[i * 4 + 2], 0, wait, dur + .4, swirl, 0); else this.to(i, this.mem[i], 0, 0, 0, 0, 0, wait, dur, swirl, 0); }
  /** Points to the places of a page's words, or (out = 0) out of them. */
  private fly(b: number, el: Element, outward: number): void {
    const bits = read(el, 260, (e) => this.rect(e), this.W, this.H), B = this.boxes[b], w = bits.map((k) => (k.line ? Math.sqrt(k.w * B.w * Math.min(k.h * B.h, 16)) * 6 + k.w * B.w : (k.w * B.w + k.h * B.h) * .55)), sum = w.reduce((a, c) => a + c, 0) || 1; let j = 0, used = 0; const share = outward ? .40 : .34, many = Math.round(this.N * share); let q = 0; const far = Math.hypot(this.W, this.H) * .6;
    for (let i = 0; i < this.N; i++) {
      if (this.mem[i] === DUST || this.hash(i) > share + .08) continue; let fx, fy, rgb; q++;
      if (q % 6 === 0) { const v = this.seed[i * 4] * 2 * (B.w + B.h); [fx, fy] = v < B.w ? [v / B.w, 0] : v < B.w + B.h ? [1, (v - B.w) / B.h] : v < 2 * B.w + B.h ? [(v - B.w - B.h) / B.w, 1] : [0, (v - 2 * B.w - B.h) / B.h]; rgb = null; }
      else { const at = ((q * .6180339) % 1) * sum; j = 0; used = 0; while (j < w.length - 1 && used + w[j] < at) used += w[j++]; const k = bits[j], s = this.seed[i * 4 + 1], z = this.seed[i * 4 + 2]; rgb = k.rgb; if (k.line) { fx = k.x + k.w * s; fy = k.y + k.h * (.22 + .56 * z); } else { const v = s * 2 * (k.w * B.w + k.h * B.h), a = k.w * B.w, h = k.h * B.h; [fx, fy] = v < a ? [k.x + v / B.w, k.y] : v < a + h ? [k.x + k.w, k.y + (v - a) / B.h] : v < 2 * a + h ? [k.x + (v - a - h) / B.w, k.y + k.h] : [k.x, k.y + (v - 2 * a - h) / B.h]; } }
      if (outward) { const d = Math.hypot(B.x + fx * B.w - this.x.x, B.y + fy * B.h - this.y.x) / far; this.to(i, PAGE, b, fx, fy, 0, 0, .14 + .2 * d + .1 * this.seed[i * 4 + 3], .46 + .12 * d, .16 * (this.x.x < this.W / 2 ? 1 : -1), 1); } else this.jump(i, PAGE, b, fx, fy); if (rgb) this.c1.set(rgb, i * 3), !outward && this.c0.set(rgb, i * 3); if (q >= many) break;
    }
  }
  private land(b: number, spread: number): void { const B = this.boxes[b], y0 = this.y.x < B.y + B.h / 2 ? 0 : 1; for (let i = 0; i < this.N; i++) if (this.r1[i] === PAGE && this.s1[i] === b) this.toBase(i, spread * (.7 * Math.abs(y0 - this.q1[i * 4 + 1]) + .3 * this.seed[i * 4 + 3]), .62, .4 * (this.q1[i * 4] < .5 ? -1 : 1)); }
  private k(i: number): number { return clamp((this.now - this.t0[i]) / this.du[i]); }

  /** Where a goal is right now: x, y, depth, how bright, how big. */
  private g = new Float32Array(5); private g3 = this.g.subarray(0, 3); private cs = [1, 0, 1, 0];
  private goal(i: number, role: number, slot: number, Q: Float32Array): void {
    const g = this.g, q = i * 4, S = this.seed, s0 = S[q], s1 = S[q + 1], s2 = S[q + 2], t = this.now, B = this.back;
    if (role === BALL) {
      const j = ((this.bi - ((s0 * 7) | 0) + 32) & 31) * 3, R = B[j + 2] * this.puff.x, a = this.cs, ux = this.u[i * 3], uy = this.u[i * 3 + 1], uz = this.u[i * 3 + 2], X = ux * a[0] + uz * a[1], Z0 = uz * a[0] - ux * a[1], Y = uy * a[2] - Z0 * a[3], Z = Z0 * a[2] + uy * a[3];
      const far = 1 - (Y * .34 + Z * .94), L = this.hist[(this.hi - ((far * 13) | 0) + 64) & 63], E = this.heard[(this.hi - (((2 - far) * 9) | 0) + 64) & 63];
      let d = 1 + .035 * Math.sin(t * 1.5 + Y * 2.7) + .026 * Math.sin(X * 3.3 - t * 1.1 + Z * 2.1) + L * (.11 + .075 * Math.sin(far * 8 - t * 9) + .05 * (s1 - .5)) - E * (.04 + .04 * Math.sin(far * 7 + t * 7)); if (this.mood === 'sleeps') d += .05 * Math.sin(t * 1.6); d *= 1 + this.thinkK.x * .05 * Math.sin(Y * 9 - t * 9);
      const nx = this.sx, ny = this.sy, st = this.st; let ox = X * d, oy = Y * d; if (st > .001) { const al = ox * nx + oy * ny; ox = ox * (1 - st * .4) + nx * al * st * 1.4; oy = oy * (1 - st * .4) + ny * al * st * 1.4; }
      g[0] = B[j] + ox * R; g[1] = B[j + 1] + oy * R; g[2] = Z; const k = (Z + 1) * .5, tw = s2 > .93 ? .5 + .5 * Math.sin(t * 5 + s1 * 40) : 0; g[3] = (.13 + .82 * k * k + .1 * L) * this.full.x; g[4] = (.62 + .72 * k + tw * .9 + L * .28) * (.7 + .6 * s1); return;
    }
    if (role === RING) {
      const j = ((this.bi - ((s0 * 11) | 0) + 32) & 31) * 3, sh = this.base.is === 'shape' ? 1.32 : 1, R = B[j + 2] * (1 + (this.puff.x - 1) * 1.4) * sh * (this.r.x < this.W * .15 ? .93 : 1), h = this.hearK.x, th = this.thinkK.x, a = s1 * TAU + t * (.34 + .05 * s2) + this.whirl * (i & 32 ? 1 : -1), c = Math.cos(a), s = Math.sin(a), rr = 1.33 + .09 * s2 * s2, tl = (i & 32 ? -.36 : -.36 + th * 1.5) + .1 * Math.sin(t * .5), ct = Math.cos(tl), sn = Math.sin(tl), ox = c * rr, oy = s * rr * (.30 + .05 * Math.sin(t * .7));
      const from = Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) / Math.PI, E = this.heard[(this.hi - ((from * 26) | 0) + 64) & 63], hr = 1.38 + (E * .46 * (1 - from * .35) + .022) * (s2 * 2 - 1) + .02 * Math.sin(a * 6 + t * 3), hx = c * hr, hy = s * hr;
      g[0] = B[j] + (ox * ct - oy * sn) * R * (1 - h) + hx * R * h; g[1] = B[j + 1] + (oy * ct + ox * sn) * R * (1 - h) + hy * R * h; g[2] = s * (1 - h) + .6 * h; const k = (g[2] + 1) * .5; g[3] = (.22 + .74 * k) * (this.base.is === 'shape' ? .8 : 1); g[4] = (.6 + .75 * k + E * h * .5) * (.75 + .5 * s0); return;
    }
    if (role === DUST) { const j = ((this.bi - ((s0 * 20) | 0) + 32) & 31) * 3, a = s0 * TAU + t * (.10 + .14 * s1) * (i & 1 ? 1 : -1), R = B[j + 2] * (1.42 + s2 * .7 + .1 * Math.sin(t * .8 + s1 * 9) + this.voice.level * .28 * (i & 2 ? 1 : .3) - this.hearK.x * .22), e = (s1 - .5) * 2.3; g[0] = B[j] + Math.cos(a) * Math.cos(e) * R; g[1] = B[j + 1] + (Math.sin(e) * .95 + Math.sin(a) * .22) * R; g[2] = Math.sin(a); g[3] = i % 3 ? 0 : (.20 + .22 * Math.sin(t * 1.1 + s1 * 30)) * (1.2 - s2); g[4] = .55 + .5 * s0; return; }
    if (role === SHAPE) {
      const F = this.forms[slot], c = F.c; if (!c) { g[0] = this.x.x; g[1] = this.y.x; g[2] = 0; g[3] = 0; g[4] = 1; return; } let x = Q[q], y = Q[q + 1]; const pi = Q[q + 2], m = F.ms[pi], p = c.thing.parts[pi], z0 = (s0 - .5) * .07; let al = 1;
      if (p?.move) { const ax = ((p.at?.[0] ?? 50) - 50) / 100, ay = ((p.at?.[1] ?? 50) - 50) / 100, dx = (x - ax) * m.size, dy = (y - ay) * m.size, co = Math.cos(m.turn), si = Math.sin(m.turn); x = ax + dx * co - dy * si + m.x / 100; y = ay + dx * si + dy * co + m.y / 100; al = m.alpha; }
      this.lay(F, x, y, z0); const edge = Q[q + 3], fl = .5 + .5 * Math.sin(t * 2.4 + s1 * 50); g[3] = (edge ? .95 : .5 + .4 * fl) * al; g[4] = (edge ? .98 : .72 + .4 * fl) * clamp(F.s / 330, .75, 1.5); if (c.thing.writes) { g[0] += (s2 - .5) * 1.5; } return;
    }
    if (role === SPOT) {
      const k = this.boxes[slot], line = Q[q + 2] > .5, w = k.w + 8, h = k.h + 8, r = Math.min(k.r + 4, w / 2, h / 2), L = 2 * (w + h) - (8 - TAU) * r, age = t - k.born; const run = k.speed * 2.6 * (1 - Math.exp(-Math.max(0, age - .2) / 1.3)), rest = clamp((age - 1.1) / 1.5), far = Q[q] * (.30 + .20 * rest); let u = line ? Q[q] + t * .012 : run + Q[q + 3] - far, nx = 0, ny = 0, x = 0, y = 0; u = fract(u) * L; const hw = w - 2 * r, hh = h - 2 * r, arc = r * Math.PI / 2;
      if (u < hw) { x = r + u; y = 0; ny = -1; } else if ((u -= hw) < arc) { const a = -Math.PI / 2 + u / r; nx = Math.cos(a); ny = Math.sin(a); x = w - r + nx * r; y = r + ny * r; } else if ((u -= arc) < hh) { x = w; y = r + u; nx = 1; } else if ((u -= hh) < arc) { const a = u / r; nx = Math.cos(a); ny = Math.sin(a); x = w - r + nx * r; y = h - r + ny * r; } else if ((u -= arc) < hw) { x = w - r - u; y = h; ny = 1; } else if ((u -= hw) < arc) { const a = Math.PI / 2 + u / r; nx = Math.cos(a); ny = Math.sin(a); x = r + nx * r; y = h - r + ny * r; } else if ((u -= arc) < hh) { x = 0; y = h - r - u; nx = -1; } else { u -= hh; const a = Math.PI + u / r; nx = Math.cos(a); ny = Math.sin(a); x = r + nx * r; y = r + ny * r; }
      const tp = t - k.tap, hit = tp < .9 ? (tp < .11 ? -9 * tp / .11 : 26 * Math.exp(-(tp - .11) * 7) * Math.sin((tp - .11) * 9 + .4) * (.5 + s2)) : 0, f = line ? 0 : Q[q], lane = hit + 2 + (line ? Q[q + 1] : Q[q + 1] * (1.2 + 9 * f * f * (1 - rest)) + f * 3 * (1 - rest)); g[0] = k.x - 4 + x + nx * lane; g[1] = k.y - 4 + y + ny * lane; g[2] = 1; g[3] = line ? .42 + .22 * Math.sin(t * 2 + s2 * 20) : (1 - f * .8) * (1 - rest) + (.55 + .25 * Math.sin(t * 1.6 + s2 * 20)) * rest; g[4] = line ? .7 : (1.45 - f * .85) * (1 - rest) + .85 * rest; return;
    }
    if (role === PAGE) { const k = this.boxes[slot]; g[0] = k.x + Q[q] * k.w + Math.sin(t * 5 + s1 * 30) * .7; g[1] = k.y + Q[q + 1] * k.h + Math.cos(t * 4 + s2 * 30) * .7; g[2] = 1; g[3] = .78; g[4] = .9; return; }
    // in the air: slowly drifting over the whole screen, near ones bigger
    const de = Q[q + 2]; g[0] = (fract(Q[q] + t * .006 * (.4 + de) + .02 * Math.sin(t * .3 + s1 * 9)) * 1.1 - .05) * this.W; g[1] = (fract(Q[q + 1] - t * .009 * (.4 + de)) * 1.1 - .05) * this.H; g[2] = de; g[3] = (.16 + .5 * de * de) * (.6 + .4 * Math.sin(t * 1.3 + s1 * 40)) * (i % 3 ? .55 : 1); g[4] = .6 + 1.5 * de * de * de;
  }
  /** A place on a thing, turned and with depth. */
  private lay(F: Form, x: number, y: number, z: number): void { const b = F.body, co = Math.cos(b.turn), si = Math.sin(b.turn), X = (x * co - y * si) * b.size + b.x / 100, Y = (x * si + y * co) * b.size + b.y / 100, cy = Math.cos(F.yaw), sy = Math.sin(F.yaw), Z = z * cy - X * sy, f = 1 / (1 - Z * .28), Y2 = Y * Math.cos(F.pitch); this.g[0] = F.x + (X * cy + z * sy) * F.s * f; this.g[1] = F.y + Y2 * F.s * f; this.g[2] = Z * 2; }

  private sx = 0; private sy = 0; private st = 0; private whirl = 0;
  private measure(): void { const [w, h] = this.o.size ? this.o.size() : this.o.host ? [this.o.host.clientWidth, this.o.host.clientHeight] : [innerWidth, innerHeight]; this.W = Math.max(1, w); this.H = Math.max(1, h); const dpr = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1; this.paint.size(this.W, this.H, Math.min(LEVELS[this.level][1], dpr)); }
  private frame = (ms: number): void => { this.raf = requestAnimationFrame(this.frame); const dt = (ms - this.last) / 1000; this.last = ms; if (dt <= 0) return; this.watch(dt); this.step(Math.min(dt, .1)); this.draw(); };
  /** Draws less when the screen can't keep up. When less doesn't help, something else is slow there, and it goes back to looking its best. */
  private watch(dt: number): void {
    if (dt > .5) { this.frames = 0; this.spent = 0; return; } this.frames++; this.spent += dt; if (this.spent < .9) return; this.fps = this.frames / this.spent; this.frames = 0; this.spent = 0; if (this.now < 2 || this.now < this.leave) return;
    if (this.before) { const was = this.before; this.before = 0; if (this.fps < was * 1.15) { this.sets(this.level - 1); this.leave = this.now + 60; return; } }
    if (this.fps > 43) { this.slow = 0; return; } if (++this.slow < 2 || this.level >= LEVELS.length - 1) return; this.slow = 0; this.before = this.fps; this.sets(this.level + 1); this.leave = this.now + 1;
  }
  private before = 0; private leave = 0;
  private sets(l: number): void { this.level = l; this.n = Math.min(this.N, LEVELS[l][0]); this.measure(); this.dirty = true; try { localStorage.setItem('kl.light2', String(l)); } catch { /* only for now */ } }

  step(dt: number): void {
    this.now += dt; const t = this.now; if (this.jobs.length) { const due = this.jobs.filter((j) => j.at <= t); if (due.length) { this.jobs = this.jobs.filter((j) => j.at > t); due.sort((a, b) => a.at - b.at).forEach((j) => j.f()); } }
    if (++this.since > 20) { this.since = 0; this.measure(); }
    const p = this.where(); this.x.to = p.x; this.y.to = p.y; this.r.to = p.r; this.x.step(dt); this.y.step(dt); this.r.step(dt); this.puff.step(dt); this.puff.x = clamp(this.puff.x, .6, 1.75); this.there.step(dt); this.full.step(dt); this.hearK.to = this.ear.on ? 1 : 0; this.hearK.step(dt); this.thinkK.step(dt);
    const talk = this.voice.step(t, dt), hear = this.ear.step(t, dt); if (talk > .5 && this.voice.on) this.puff.v += talk * dt * 5;
    // the past of where it was and how loud it was: the points further back come after it
    this.hold += dt; let k = 0; while (this.hold > 1 / 60 && k++ < 7) { this.hold -= 1 / 60; this.bi = (this.bi + 1) & 31; this.back[this.bi * 3] = this.x.x; this.back[this.bi * 3 + 1] = this.y.x; this.back[this.bi * 3 + 2] = this.r.x; this.hi = (this.hi + 1) & 63; this.hist[this.hi] = talk; this.heard[this.hi] = hear; }
    this.spin += dt * (.20 + this.thinkK.x * 1.5 + talk * .3); this.whirl += dt * this.thinkK.x * 3.2; const sp = Math.hypot(this.x.v, this.y.v); this.st += (clamp(sp / (this.r.x + 1) * .05, 0, .34) - this.st) * Math.min(1, dt * 12); if (sp > 4) { this.sx = this.x.v / sp; this.sy = this.y.v / sp; }
    this.faces(t, dt); const yaw = this.spin + this.lx.x * .5, pit = -this.ly.x * .4 + .12; this.cs = [Math.cos(yaw), Math.sin(yaw), Math.cos(pit), Math.sin(pit)];
    for (const B of this.boxes) { if (B.on.to || B.on.x > .01 || t - B.born < 2.6) this.measureBox(B); B.on.step(dt); }
    this.forms.forEach((F, i) => { F.on.step(dt); if (F.c && (F.on.x > .003 || t - F.born < 3 || (this.base.is === 'shape' && this.base.form === i))) this.pose(F, t); });
    const a = this.at, c = this.rgb, melt = Math.exp(-dt * 7), g = this.g, V = this.V, P = this.P, f60 = 1 / Math.max(.004, dt * 60), big = this.n < 1300 ? 1.6 : this.n < 2000 ? 1.45 : this.n < 3000 ? 1.22 : this.n < 6000 ? 1 : .9, scale = clamp(this.r.x / 150, .72, 1.5) * big, wide = clamp(this.W / 700, .8, 1.35) * big; let front = 0;
    for (let i = 0; i < this.n; i++) {
      const e = this.k(i), j = i * 3; this.goal(i, this.r1[i], this.s1[i], this.q1); let x = g[0], y = g[1], z = g[2], al = g[3], s = g[4] * (this.r1[i] <= DUST ? scale : wide); const K = e >= 1 ? 1 : this.ez[i] ? out(e) : ease(e);
      if (e < 1) { this.goal(i, this.r0[i], this.s0[i], this.q0); const s2 = g[4] * (this.r0[i] <= DUST ? scale : wide), X = g[0], Y = g[1], dx = x - X, dy = y - Y, w = this.sw[i] * 4 * K * (1 - K) * (.6 + .8 * this.seed[i * 4]); x = X + dx * K - dy * w; y = Y + dy * K + dx * w; z = g[2] + (z - g[2]) * K; al = g[3] + (al - g[3]) * K; s = s2 + (s - s2) * K + Math.sin(e * Math.PI) * .35; }
      if (this.D[j] || this.D[j + 1]) { this.D[j] *= melt; this.D[j + 1] *= melt; this.D[j + 2] *= melt; x += this.D[j]; y += this.D[j + 1]; if (Math.abs(this.D[j]) + Math.abs(this.D[j + 1]) < .05) this.D[j] = this.D[j + 1] = 0; }
      const vx = (x - P[j]) * f60, vy = (y - P[j + 1]) * f60; V[i * 2] += (vx - V[i * 2]) * .55; V[i * 2 + 1] += (vy - V[i * 2 + 1]) * .55; P[j] = x; P[j + 1] = y; P[j + 2] = z; if (this.gone[i]) { if (this.r1[i] !== PAGE) this.gone[i] = 0; else this.fade[i] = Math.max(0, this.fade[i] - dt * 4); } else if (this.fade[i] < 1) this.fade[i] = Math.min(1, this.fade[i] + dt * 5);
      const o = i * 6; a[o] = x; a[o + 1] = y; a[o + 2] = s * 1.75; a[o + 3] = clamp(al * this.fade[i]); const v2 = Math.abs(V[i * 2]) + Math.abs(V[i * 2 + 1]); a[o + 4] = v2 > 1.6 ? V[i * 2] : 0; a[o + 5] = v2 > 1.6 ? V[i * 2 + 1] : 0;
      const m = i * 4; if (e < 1 || this.dirty) { c[m] = 255 * (this.c0[j] + (this.c1[j] - this.c0[j]) * K); c[m + 1] = 255 * (this.c0[j + 1] + (this.c1[j + 1] - this.c0[j + 1]) * K); c[m + 2] = 255 * (this.c0[j + 2] + (this.c1[j + 2] - this.c0[j + 2]) * K); } else if (this.done[i] !== this.t0[i]) { c[m] = 255 * this.c1[j]; c[m + 1] = 255 * this.c1[j + 1]; c[m + 2] = 255 * this.c1[j + 2]; this.done[i] = this.t0[i]; } front++;
    }
    this.dirty = false; this.run = fract(this.run + dt * .4);
  }
  private winkAt = -9; private ringAt = -9; private hold = 0; private dirty = true; private done = new Float32Array(LEVELS[0][0]).fill(-99);

  /** A thing stands where the ball would be, sways a little, and its parts do what they do. */
  private pose(F: Form, t: number): void {
    const c = F.c!, th = c.thing, age = t - F.born, my = this.base.is === 'shape' && this.forms[this.base.form] === F; if (my || !F.stay) { const w = Math.max(.6, th.wide ?? 1), alone = this.r.x > this.W * .15, h = F.size || (th.writes ? (alone ? this.H * .26 : this.r.x * 1.7) : this.r.x * 2.35); F.s = Math.min(h, this.W * .9 / w); const half = Math.min(this.W / 2, F.s * w / 2 + 14); F.x = clamp(this.x.x, half, this.W - half); F.y = clamp(this.y.x + (th.writes ? this.r.x * .1 : 0), F.s / 2, this.H - F.s / 2); F.s *= 1 + (this.puff.x - 1) * .8; }
    F.yaw = th.spins ? (age < 1 ? 0 : ((age - 1) * 2.1 + Math.PI / 2) % Math.PI - Math.PI / 2) : .18 * Math.sin(age * .8) * clamp(age - .8) * (th.writes ? .55 : 1) + this.lx.x * .2; F.pitch = .05 * Math.sin(age * .7 + 1); const zero = (m: Move) => { m.x = m.y = m.turn = 0; m.size = m.alpha = 1; }, on = Math.max(0, age - .55); zero(F.body); th.body?.(on, F.body); F.body.y += 1.2 * Math.sin(age * 1.8); if (this.voice.on) F.body.size *= 1 + this.voice.level * .06;
    const pic = F.pic!, g = this.g, W = c.wide * 1.12 / 2, H = 1.12 / 2; pic.on = clamp(F.on.x) * .93; pic.wipe = th.writes ? age * 1.55 - .5 : 9; pic.shine = fract(age * .28 - .18) * 3.2 - .9;
    th.parts.forEach((p, i) => { const m = F.ms[i]; zero(m); p.move?.(on, m); m.alpha = clamp(m.alpha); pic.alphas[i] = m.alpha; const ax = ((p.at?.[0] ?? 50) - 50) / 100, ay = ((p.at?.[1] ?? 50) - 50) / 100, co = Math.cos(m.turn), si = Math.sin(m.turn); for (let k = 0; k < 4; k++) { const x0 = (k & 1 ? W : -W) - ax, y0 = (k >> 1 ? H : -H) - ay, dx = x0 * m.size, dy = y0 * m.size; this.lay(F, ax + dx * co - dy * si + m.x / 100, ay + dx * si + dy * co + m.y / 100, 0); pic.corners[i * 12 + k * 3] = g[0]; pic.corners[i * 12 + k * 3 + 1] = g[1]; pic.corners[i * 12 + k * 3 + 2] = 1 - g[2] * .14; } });
  }

  /** Where it looks, how it feels, and that it blinks. */
  private faces(t: number, dt: number): void {
    const E = this.eyes; if (this.gaze && t > this.gazeTill) this.gaze = null; if (t > this.moodTill) this.mood = this.thinkK.to ? 'thinks' : 'calm'; let gx = 0, gy = 0; const G = this.gaze;
    if (this.mood === 'thinks') { gx = .55 * Math.sin(t * .9); gy = -.8; } else if (G === 'you' || (!G && (this.voice.on || this.ear.on))) { const w = this.o.who?.(); gx = w ? w.x * .85 : .07 * Math.sin(t * .7); gy = w ? w.y * .6 : .06; }
    else if (G) { let x = 0, y = 0; if ('getBoundingClientRect' in G) { const b = this.rect(G); x = b.left + b.width / 2; y = b.top + b.height / 2; } else if ('w' in G) { x = G.x + G.w / 2; y = G.y + G.h / 2; } else { x = G.x; y = G.y; } const dx = (x - this.x.x) / (this.W * .42), dy = (y - this.y.x) / (this.H * .3), m = Math.max(1, Math.hypot(dx, dy)); gx = dx / m; gy = dy / m; }
    else if (this.o.who?.()) { const w = this.o.who()!; gx = w.x * .85; gy = w.y * .6; }
    else { if (t > this.idleAt) { this.idleAt = t + 1.1 + Math.random() * 2.6; const k = Math.random(); this.idleTo = k < .45 ? [0, .05] : [(Math.random() - .5) * 1.7, (Math.random() - .55) * .9]; if (k > .82) this.tilt.to = (Math.random() - .5) * .3; else this.tilt.to = 0; } [gx, gy] = this.idleTo; }
    this.lx.to = clamp(gx, -1, 1); this.ly.to = clamp(gy, -1, 1); this.lx.step(dt); this.ly.step(dt); if (this.ear.on) this.tilt.to = .13 * Math.sin(t * .8); else if (this.voice.on) this.tilt.to = .05 * Math.sin(t * 1.7); this.tilt.step(dt);
    const m = this.mood, hap = m === 'happy' ? 1 : 0; E.low.to = this.voice.on ? .08 : 0; E.arc.to = hap; E.big.to = m === 'wow' ? 1.24 : this.ear.on ? 1.1 : 1; E.pupil.to = m === 'wow' ? .82 : m === 'curious' || this.ear.on ? 1.1 : 1; E.odd.to = m === 'curious' ? 1 : 0; E.zz.to = m === 'sleeps' ? 1 : 0;
    let shut = 0; const lid = m === 'thinks' ? .16 : m === 'curious' ? .05 : 0; if (t > this.blinkAt) { const k = t - this.blinkAt; if (k < .12) { shut = 1; } else if (m !== 'sleeps') { this.blinkAt = t + (this.blinks++ % 4 === 2 ? .16 : 1.7 + Math.random() * 3.4); } } E.shut.to = shut; E.lid.to = lid;
    const f = this.base.is === 'shape' ? this.forms[this.base.form].c?.thing.eyes ?? null : null, sh = this.base.is === 'shape'; E.on.to = this.there.to && (!sh || f) ? 1 : 0; for (const s of [E.lid, E.shut, E.low, E.arc, E.big, E.pupil, E.on, E.odd, E.zz]) s.step(dt);
    { const L = this.lips, v = this.voice.on ? clamp(this.voice.level * 1.75) : 0, ball = !sh && !!this.there.to; L.on.to = this.mouth && ball ? 1 : 0; L.open.to = this.voice.on ? .05 + .95 * v : hap ? .62 : m === 'wow' ? .8 : 0; L.bow.to = m === 'thinks' ? .12 : m === 'curious' ? .22 : hap ? .95 : m === 'wow' ? .45 : this.voice.on ? .55 - .2 * v : this.ear.on ? .58 : .72; L.wide.to = m === 'thinks' ? .52 : m === 'wow' ? .74 : m === 'curious' ? .66 : hap ? 1.2 : this.voice.on ? 1.04 - .2 * v : this.ear.on ? .8 : 1; for (const s of [L.on, L.open, L.bow, L.wide]) s.step(dt); }
    // on a thing the eyes sit where the thing has room for them
    if (sh && f) { this.mix.to = 1; this.fs = f; this.eyeOn = this.base.form; } else if (!sh) this.mix.to = 0; this.mix.step(dt);
  }
  private mix = new Spring(0, 70, .9); private fs = { x: 50, y: 50, s: 1 }; /** the thing they sit on, or sat on last */ private eyeOn = 0;

  draw(): void {
    const p = this.paint, t = this.now, R = this.r.x * this.puff.x, on = clamp(this.there.x) * clamp(this.full.x), talk = this.voice.level, hear = this.ear.level; p.clear();
    if (on > .01) p.ball({ x: this.x.x, y: this.y.x, r: R * (1 + talk * .05), on, talk: clamp(Math.max(talk * 1.1, 1 - (t - this.ringAt) * 1.6)), hear: clamp(this.hearK.x * (.25 + hear)), hot: clamp(talk * .8 + (this.puff.x - 1) * 1.6), ear: clamp(this.hearK.x), mind: clamp(this.thinkK.x), sx: this.sx, sy: this.sy, sk: this.st * .5 }, t);
    for (const B of this.boxes) if (B.frame && B.on.x > .02) p.frame({ x: B.x - 4, y: B.y - 4, w: B.w + 8, h: B.h + 8, r: B.r + 4, on: clamp(B.on.x), run: fract((t - B.born) * B.speed) });
    for (const F of this.forms) if (F.c && F.pic && F.on.x > .01) p.pic(F.pic);
    p.dots(this.at, this.rgb, 0, this.n);
    const E = this.eyes, eo = clamp(E.on.x); if (eo < .02) return; const F = this.forms[this.eyeOn], left = this.base.is === 'shape' ? 0 : 1, mx = clamp(this.mix.x), T = this.tilt.x, e: Eye = { x: 0, y: 0, w: 0, h: 0, on: eo, lid: 0, low: 0, arc: 0, pupil: E.pupil.x, turn: 0, lx: this.lx.x, ly: this.ly.x }, nod = talk * .035;
    for (const s of [-1, 1]) {
      const a = this.lx.x * .52 + s * .335, b = this.ly.x * .44 - .09 - nod, X = Math.sin(a) * Math.cos(b), Y = Math.sin(b), k = Math.cos(a) / Math.cos(.335); let x = this.x.x + (X * Math.cos(T) - Y * Math.sin(T)) * R * .96, y = this.y.x + (Y * Math.cos(T) + X * Math.sin(T)) * R * .96, w = R * .172 * Math.max(.45, k), h = R * .235 * (1 - .12 * Math.abs(this.ly.x)), tu = T;
      if (mx > .01 && F.c) { const q = this.fs, S = F.s * .5 * q.s, ex = (q.x - 50) / 100 + s * .16 * q.s * 1.1 + this.lx.x * .035, ey = (q.y - 50) / 100 + this.ly.x * .025; this.lay(F, ex, ey, .06); x += (this.g[0] + (this.x.x - F.x) * left - x) * mx; y += (this.g[1] + (this.y.x - F.y) * left - y) * mx; w += (S * .15 * Math.max(.3, Math.cos(F.yaw)) - w) * mx; h += (S * .205 - h) * mx; tu = T * (1 - mx) + F.body.turn * mx; }
      const wk = t - this.winkAt, zz = Math.max(clamp(E.zz.x), s > 0 ? clamp(Math.min(wk / .06, (.5 - wk) / .07)) : 0); const od = 1 + s * .13 * E.odd.x, big = E.big.x * od * (.4 + .6 * eo), bl = clamp(E.lid.x); e.x = x; e.y = y; e.w = w * big * (1 + .08 * clamp(E.shut.x)); e.h = h * big * (1 - .92 * clamp(E.shut.x) * (1 - clamp(E.arc.x)) * (1 - zz)); e.lid = bl; e.low = clamp(E.low.x, 0, .5); e.arc = zz > .02 ? -zz : clamp(E.arc.x); e.turn = tu + s * .05 * E.odd.x; p.eye(e);
    }
    const L = this.lips, lo = clamp(L.on.x) * eo * (1 - mx); if (lo > .02 && p.mouth) { const a = this.lx.x * .52, b = this.ly.x * .44 + .4 - nod, X = Math.sin(a) * Math.cos(b), Y = Math.sin(b); p.mouth({ x: this.x.x + (X * Math.cos(T) - Y * Math.sin(T)) * R * .96, y: this.y.x + (Y * Math.cos(T) + X * Math.sin(T)) * R * .96 - Math.max(0, L.open.x) * R * .03, w: R * .185 * Math.max(.3, L.wide.x) * Math.max(.5, Math.cos(a)), open: Math.max(0, L.open.x), bow: L.bow.x, on: lo, turn: T }); }
  }
}
