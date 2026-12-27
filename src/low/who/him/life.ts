/**
 * HE LIVES HERE (BUILD, on the main chat's order of Dec 26, 9:46 PM). The body is the character lane's (src/, packed in engine.js and *.data.js, nothing comes from outside); this is what he does with
 * it on the real page: walks in, stands in his place, looks at whoever touches the glass, opens his mouth to the real voice's sound, points at the real button, and never stands frozen, with or
 * without a voice, with or without a camera. One of him only, one glass over everything that lets every finger through.
 * The other look, one word: `?look=light` behind the address, or klHimIs.look('light').
 */
import { CanvasTexture, LinearSRGBColorSpace, light, Lips, man, Stage, Texture, unpack, WebGLRenderer, type Actor, type Glass } from './engine.js';
import manShapes from './man.data.js';
import lightShapes from './light.data.js';
import type { Talk } from '@/assistant/talk';
import { real } from '@/frame/eyes';
import { stage, useStage, type Point } from '@/shows/stage';
import type { Room } from '../body';

export type Which = 'man' | 'light';
const LOOKS = { man: { is: man, shapes: manShapes, /** half as wide as he is with his hands down */ half: 0.54, high: 2.3 }, light: { is: light, shapes: lightShapes, half: 0.98, high: 1.72 } };
const CAPS = ['black', 'dark', 'gloss', 'glove', 'gold', 'hair', 'purple', 'skin', 'soft', 'velvet', 'white'];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const talk = () => (window as unknown as { klTalk?: Talk }).klTalk;
interface Seen { on(f: (e: { is: string; many?: boolean }) => void): () => void; eyes?(): { x: number; y: number; near: number } | null }
const eyes = () => (window as unknown as { klSee?: Seen }).klSee;

async function open(text: string): Promise<(name: string) => ArrayBuffer | undefined> {
  const z = Uint8Array.from(atob(text), (c) => c.charCodeAt(0)), b = await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true);
  const list = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) as Record<string, [number, number]>; return (name) => { const x = list[name]; return x && b.slice(4 + n + x[0], 4 + n + x[0] + x[1]); };
}
async function picture(b: ArrayBuffer): Promise<HTMLImageElement> { const i = new Image(), u = URL.createObjectURL(new Blob([b], { type: 'image/webp' })); i.src = u; await i.decode(); URL.revokeObjectURL(u); return i; }

class Life {
  which: Which; canvas: HTMLCanvasElement | null = null; st: Stage | null = null; a: Actor | null = null; error = '';
  private r: WebGLRenderer | null = null; private room: { e: HTMLElement; of: Room } | null = null; private is = ''; private at = 0; private odd = false; private frame = 0; private home = 0; private lips = new Lips(); private busy = 0; private look = { x: 0, y: 0.2, until: 0 }; private said = ''; private state = ''; private want: Point | null = null; private spot = { x: 0, y: 0 }; private tap = 0; private low = 0; private loads: Promise<void> | null = null; private seen = false; private off: (() => void)[] = []; private came = false;
  constructor() { let q = ''; try { q = new URLSearchParams(location.search).get('look') ?? localStorage.getItem('kl.look') ?? ''; } catch { /* then the first one */ } this.which = q === 'light' ? 'light' : 'man'; }

  /** The page gives him his place, and takes it away again (signing up stands there). */
  enter(e: HTMLElement, of: () => Room): () => void {
    this.room = { e, get of() { return of(); } }; void this.load(); const c = this.canvas; if (c) c.style.display = ''; this.run();
    return () => { if (this.room?.e !== e) return; this.room = null; cancelAnimationFrame(this.frame); this.frame = 0; if (this.canvas) this.canvas.style.display = 'none'; };
  }
  /** The other one comes, at the same place. */
  look_(w: Which): Promise<void> { if (w === this.which && this.a) return Promise.resolve(); this.which = w; try { localStorage.setItem('kl.look', w); } catch { /* only for now */ } this.off.forEach((f) => f()); this.off = []; this.r?.dispose(); this.canvas?.remove(); this.r = null; this.canvas = null; this.st = null; this.a = null; this.is = ''; this.loads = null; this.came = false; return this.load(); }
  private load(): Promise<void> {
    return this.loads ||= (async () => {
      const me = this.which, L = LOOKS[me], c = document.createElement('canvas'); c.id = 'kl-him'; c.setAttribute('aria-hidden', 'true');
      try {
        const r = new WebGLRenderer({ canvas: c, alpha: true, antialias: true, powerPreference: 'high-performance' }); r.outputColorSpace = LinearSRGBColorSpace; r.setClearColor(0, 0);
        const get = await open(L.shapes), caps: Record<string, Texture> = {}, geo: Record<string, unknown> = {}; await Promise.all(CAPS.map(async (n) => { const t = new Texture(await picture(get(`${n}.webp`)!)); t.needsUpdate = true; caps[n] = t; })); for (const n of ['hands', 'gloves', 'man', 'light']) { const b = get(`${n}.bin`); if (b) geo[n] = unpack(b); }
        const none = document.createElement('canvas'); none.width = none.height = 4; const blank = new CanvasTexture(none); if (me !== this.which) { r.dispose(); return; }
        const env = { caps, geo, patch: JSON.parse(new TextDecoder().decode(get('patch.json')!)), blank, canvasTexture: (w: number, h: number) => { const x = document.createElement('canvas'); x.width = w; x.height = h; const t = new CanvasTexture(x); return { texture: t, ctx: x.getContext('2d'), upload: () => { t.needsUpdate = true; } }; } };
        this.r = r; this.canvas = c; document.documentElement.append(c); this.st = new Stage(env, L.is, this.glass() ?? { W: innerWidth, H: innerHeight, ground: 40, unit: 200 }); this.a = this.st.actor; c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); }); this.hangIn(); this.is = ''; this.run();
      } catch (e) { this.error = String((e as Error)?.message ?? e); c.remove(); /* a glass that can't draw him: the place stays clean, the prompts and the voice work */ }
    })();
  }

  /** Where something lies on his own glass. (Looked at in a smaller frame, everything is measured smaller than it is.) */
  private on(r: { left: number; top: number; width: number; height: number }) { const c = this.canvas && real.rect(this.canvas), z = (c?.width || 0) / (this.canvas?.offsetWidth || 0) || 1, x = c?.width ? c.left : 0, y = c?.width ? c.top : 0; return { left: (r.left - x) / z, top: (r.top - y) / z, width: r.width / z, height: r.height / z }; }
  /** His place in pixels of the glass, out of the room the page gave him. */
  private glass(): Glass | null {
    const p = this.room; if (!p?.e.isConnected) return null; const b = this.on(real.rect(p.e)), of = p.of, k = b.width / of.w || of.k, L = LOOKS[this.which], left = of.wide ? of.w : of.asks.x, unit = Math.min(of.tall / L.high, (left - 24) / 2 / L.half) * k;
    this.home = b.left + clamp(of.home, L.half * unit / k + 6, 1e9) * k; return { W: innerWidth, H: innerHeight, ground: innerHeight - (b.top + of.floor * k), unit };
  }
  private fits() {
    const g = this.glass(), st = this.st, r = this.r, c = this.canvas; if (!g || !st || !r || !c || !g.W || !g.H) return; const is = [g.W, g.H, g.ground, g.unit, this.home].map(Math.round).join(); if (is === this.is) return; const first = !this.is; this.is = is;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.8e6 / (g.W * g.H)))); r.setSize(g.W, g.H, false); c.style.width = `${g.W}px`; c.style.height = `${g.H}px`; if (first) { const h = this.glass(); if (h) Object.assign(g, h); } st.fit(g); const x = st.x(this.home);
    if (first && !this.came) { this.came = true; this.a!.s.x.set(st.x(-g.unit * LOOKS[this.which].half)); this.a!.walkTo = x; this.busy = performance.now() + 5000; setTimeout(() => this.a?.do('wave'), 1700); } else if (!this.want) this.a!.walkTo = Math.abs(this.a!.s.x.x - x) > 0.02 ? x : null;
  }

  private hangIn() {
    // he points: TOOLS says where, he's there with the tip, and only then it's pressed
    this.off.push(stage.body({ reach: (p) => this.reach(p), press: () => { this.tap = 1; }, rest: () => this.rest() }));
    const finger = (e: PointerEvent) => { const p = this.on({ left: e.clientX, top: e.clientY, width: 0, height: 0 }); this.look = { x: clamp((p.left - this.home) / innerWidth * 1.7, -1, 1), y: clamp((innerHeight - p.top) / innerHeight * 1.5 - 0.35, -0.6, 1), until: performance.now() + 1800 }; }; addEventListener('pointerdown', finger, true); this.off.push(() => removeEventListener('pointerdown', finger, true));
  }
  /** Where the tip has to be: at the lower edge, so that the stick doesn't lie on the words. */
  private aim() { const g = this.want && stage.spot(this.want.e); if (!g || !g.w || !g.h) return; const s = this.on({ left: g.x, top: g.y, width: g.w, height: g.h }); this.spot = { x: clamp(s.left + s.width * (s.width > innerWidth * 0.4 ? 0.3 : 0.6), 8, innerWidth - 8), y: clamp(s.height > innerHeight * 0.09 ? s.top + s.height * 0.62 : s.top + s.height + 1, 8, innerHeight - 8) }; }
  private async reach(p: Point): Promise<void> {
    const a = this.a, st = this.st; if (!a || !st || !this.room) return; this.want = p; this.aim(); a.stop('away'); for (const n of ['wave', 'ask', 'show', 'shrug', 'thumb', 'think', 'laugh']) a.stop(n); if (!a.is('point') && !a.is('stick')) { st.pointAt(this.spot.x, this.spot.y); a.do('stick', { joke: false }); }
    const t = performance.now(); while (performance.now() - t < 1150) { await wait(30); if (this.want !== p) return; if (a.is('point') && a.tipNow && a.s.stick.x > 0.9) { const [x, y] = st.px(a.tipNow); if (Math.hypot(x - this.spot.x, y - this.spot.y) < 0.02 * innerHeight) return; } }
  }
  private rest() { const a = this.a; if (!this.want || !a) return; this.want = null; if (a.is('point') || a.is('stick')) { a.stop('point'); a.stop('stick'); a.do('away'); } a.target = null; a.tipAt = null; }

  /** What he does with what he says. Only small things, and never while he shows something. */
  private acts(line: string) { const a = this.a!; if (this.want || a.acts.length) return; if (/\?\s*$/.test(line)) a.do('ask', { len: 2.2 }); else if (/\b(done|sent|booked|ready|there it is|perfect)\b/i.test(line)) a.do('thumb'); else if (/\b(hi|hello|hey|good (morning|afternoon|evening)|bye|thank you)\b/i.test(line)) a.do('wave', { n: 2 }); else if (/\b(look|see|here'?s|up there|this is)\b/i.test(line)) a.do('show'); else if (/^(yes|sure|of course|exactly|right)\b/i.test(line)) a.do('nod'); }
  private hears(dt: number, now: number) {
    const a = this.a!, t = talk(), v = t?.get(), up = !!v && (v.state !== 'rest' || !!v.call), line = t?.line, s = up ? line?.sound?.() : null, m = a.vis;
    if (s) { const x = this.lips.hear(s.data, s.rate, dt); m.open = x.open; m.wide = x.wide; m.round = x.round; a.speaking = x.on ? 1 : 0; }
    else { const l = up ? line?.level() ?? 0 : 0; m.open += (l * 0.9 - m.open) * 0.4; m.wide *= 0.7; m.round *= 0.7; a.speaking = l > 0.05 ? 1 : 0; }
    if (v && v.state !== this.state) { this.state = v.state; if (v.state === 'thinking' && !this.want) setTimeout(() => { if (this.state === 'thinking' && !this.want && this.a && !this.a.acts.length) this.a.do('think', { len: 3.2 }); }, 700); else if (v.state !== 'thinking') a.stop('think'); if (v.state === 'listening') this.busy = now; }
    // one sentence at a time, once
    const said = v?.line ?? ''; if (said !== this.said) { const end = /[.!?]\s*$/.test(said); this.said = said; if (said && end && up) this.acts(said.split(/(?<=[.!?])\s+/).filter(Boolean).pop() ?? ''); }
    if (up || a.acts.length || this.want) this.busy = now;
  }
  private run() { if (this.frame || !this.room || !this.st) return; this.at = performance.now(); const go = (t: number) => { this.frame = requestAnimationFrame(go); this.step(t); }; this.frame = requestAnimationFrame(go); }
  private step(t: number) {
    const a = this.a, st = this.st, r = this.r; if (!a || !st || !r) return; const quiet = !a.acts.length && !a.speaking && a.walkTo === null && !this.want; this.odd = !this.odd; if (quiet && this.odd && t - this.at < 30) return; // at rest half as many pictures: a weak glass keeps its strength for the talk
    const dt = clamp((t - this.at) / 1000, 0.001, 0.05); this.at = t; if ((this.low += dt) > 0.4 || !this.is) { this.low = 0; this.fits(); }
    if (!this.seen && eyes()) { this.seen = true; const o = eyes()!.on((e) => this.camera(e.is)); this.off.push(() => { o(); this.seen = false; }); }
    const e = eyes()?.eyes?.(); if (t < this.look.until) { a.seen.x += (this.look.x - a.seen.x) * 0.2; a.seen.y += (this.look.y - a.seen.y) * 0.2; } else { a.seen.x += ((e ? e.x : Math.sin(t / 5300) * 0.18) - a.seen.x) * 0.06; a.seen.y += ((e ? e.y : 0.22) - a.seen.y) * 0.06; }
    this.hears(dt, t); if (this.want) { this.aim(); const dip = this.tap > 0 ? Math.sin(this.tap * Math.PI) * innerHeight * 0.009 : 0; this.tap = Math.max(0, this.tap - dt * 4.5); st.pointAt(this.spot.x, this.spot.y - dip); }
    // nobody talks to him for a while: he isn't a picture on the wall
    if (t - this.busy > 11_000) { this.busy = t; const n = Math.floor(t / 11_000) % 4; if (!useStage.getState().on) a.do(n === 0 || n === 2 ? 'wave' : n === 1 ? 'shrug' : 'show', n === 2 ? { n: 2, i: 1 } : {}); }
    st.step(dt); r.render(st.scene, st.cam);
  }
  /** What the camera tells him (SEE.md). The picture itself is drawn by SEE. */
  private camera(is: string) { const a = this.a; if (!a || this.want) return; if (is === 'passing' || is === 'came') a.do('wave'); else if (is === 'left') { a.stop('phone'); a.do('wave', { n: 2 }); } else if (is === 'phone') a.do('phone'); else if (is === 'snap') { const p = a.acts.find((x) => x.name === 'phone'); if (p) p.arg.shoot = 1; } else if (is === 'putaway') a.stop('phone'); }
}
export const life = new Life();
if (typeof window !== 'undefined') Object.assign(window, { klHimIs: { get life() { return life; }, look: (w: Which) => life.look_(w), do: (n: string, o?: Record<string, unknown>) => life.a?.do(n, o) } });
