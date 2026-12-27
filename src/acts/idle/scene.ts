/**
 * ACT 0, NOBODY THERE (Chaim, Dec 27, 1:06 AM: "The light looks around and calls people over"; ACT0.md). The stage: where the light is, what flies, the big words. A stop (index.ts) only says
 * "now this happens", here it moves, sixty times a second, all of it by springs, so nothing fades like a slide. Seen from fifteen feet away and without a sound.
 * Units: 1080 is the width of the glass, y from its top.
 */
import { create } from 'zustand';
import type { Row } from '@/modules/conversations/more/inbox';
import { real } from '@/frame/eyes';
import { near, useNear } from '@/canvas/near';
import { light } from '@/light';
import { see } from '@/see';

/** The rows of the inbox that stands close. */
export const useIdle = create<{ rows: Row[]; chosen: string | null }>(() => ({ rows: [], chosen: null }));
export interface Spot { x: number; y: number; r: number }
type Is = 'away' | 'in' | 'there' | 'sucked' | 'inside' | 'blown' | 'landed';
/** Where a piece stands: its middle, how crooked, how big. */
export interface At { x: number; y: number; rot?: number; s?: number }
export type Side = 'l' | 'r' | 't' | 'b' | 'light';
interface Note { key: string; e: HTMLElement; w: number; h: number; is: Is; t: number; wait: number; x: number; y: number; vx: number; vy: number; rot: number; s: number; o: number; home: Required<At>; from: { x: number; y: number; s: number; rot: number }; hits: boolean; to: { x: number; y: number; w: number }; long: number; bend: number; then?: () => void }
/** A list row in the inbox's own points: on the tall glass the list is 248 wide and stands 8 from its edge, a row 232, the first one 162 from the top. */
const LIST = 248, ROW = { x: 16, y: 162, w: 232, h: 90 };
/** How close the inbox stands. */
const CLOSE = 3.5;
/** The light's own springs (light/light.ts: x and y 46, .76, r 80, .62): it's told so far ahead that it is exactly where the scene wants it. Seconds, and per second squared. */
const LEADS = { x: [0.224, 1 / 46], y: [0.218, 1 / 46], r: [0.139, 1 / 80] };
const px = (n: number) => `${n.toFixed(1)}px`, land = 'cubic-bezier(.2,1.5,.4,1)';

class Scene {
  root: HTMLElement | null = null; /** The messages: they lie over the light and bury it. */ private front: HTMLElement | null = null; H = 1920; top = 172; foot = 1320; sign = 1630; private k = 1; private x0 = 0;
  private notes: Note[] = []; private by = new Map<string, Note>(); private cover!: HTMLElement; private near!: HTMLElement; private list!: HTMLElement; private words: HTMLElement | null = null; private low: HTMLElement | null = null;
  private frame = 0; private last = 0; private t = 0;
  private at: Spot = { x: 540, y: 900, r: 200 }; private v: Spot = { x: 0, y: 0, r: 0 }; private to: Spot = { x: 540, y: 900, r: 200 }; private w = 9; private damp = 0.75; private quake = 0; /** It shakes, as somebody who holds his breath. */ tremble = 0;
  /** Where it looks, -1 to 1. A name: at that piece. null: where it likes, or at whoever goes by. */ private eye: { x: number; y: number } | string | null = null; private person = true; private near0 = { x: 0, y: 0 };

  // ── there, and gone ──
  mount(root: HTMLElement, front: HTMLElement): () => void {
    const all = <T extends HTMLElement>(q: string) => [...root.querySelectorAll<T>(q), ...front.querySelectorAll<T>(q)]; this.root = root; this.front = front; this.cover = all('.i0-cover')[0]; this.near = all('.i0-near')[0]; this.list = all('.i0-list')[0]; this.words = this.low = null; this.measures();
    const one = 1080 / (root.offsetWidth || 1080); this.notes = all('.i0-note').map((e, i) => ({ key: e.dataset.note ?? '', e, w: e.offsetWidth * one, h: e.offsetHeight * one, is: 'away', t: 0, wait: 0, x: 0, y: 0, vx: 0, vy: 0, rot: 0, s: 1, o: 0, home: { x: 540, y: 900, rot: 0, s: 1 }, from: { x: 0, y: 0, s: 0, rot: 0 }, hits: false, to: { x: 0, y: 0, w: 0 }, long: 0.3, bend: i % 2 ? 1 : -1 })); this.by = new Map(this.notes.map((n) => [n.key, n]));
    this.at = { x: 540, y: this.mid, r: 200 }; this.to = { ...this.at }; this.v = { x: 0, y: 0, r: 0 }; this.eye = null; this.person = true; this.tremble = this.quake = 0; light.eyes(() => this.eyes()); addEventListener('resize', this.measures); this.last = 0;
    const step = (ms: number) => { this.frame = requestAnimationFrame(step); this.runs(ms); }; this.frame = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(this.frame); removeEventListener('resize', this.measures); this.root = this.front = null; light.eyes(() => see.eyes()); light.is('rest'); useIdle.setState({ rows: [], chosen: null }); };
  }
  /** Anew at the start of every stop: under the light the page may have moved since. */
  measures = (): void => { if (typeof document === 'undefined' || !document.documentElement.style.getPropertyValue) return; const h = document.documentElement.style, n = (x: string) => parseFloat(h.getPropertyValue(x)) || 0; this.k = n('--fr-k') || 1; this.x0 = n('--fr-x'); this.H = innerHeight / this.k; this.top = n('--fr-page-y'); this.foot = n('--fr-below-y') || this.H * 0.69; const r = this.stood(document.querySelector('.l6-sign')); this.sign = r && r.h ? r.y : this.H * 0.85; };
  /** Where something of the page is, in units: measured against this drawing itself, so it's right however the glass is made bigger or smaller. */
  private stood(e: Element | null): { x: number; y: number; w: number; h: number } | null { if (!e || !this.root) return null; const r = real.rect(e), o = real.rect(this.root), u = 1080 / (o.width || 1080); return { x: (r.left - o.left) * u, y: (r.top - o.top) * u, w: r.width * u, h: r.height * u }; }
  /** The middle of the free room, over "Talk to me". */ get mid(): number { return this.top + (this.sign - this.top) * 0.55; }
  /** Somebody comes: all of it flies into the light, in the same moment. The page has forgotten this drawing already, so it's done with a copy of it. */
  leaves(): void {
    const copy = (r: HTMLElement | null) => { const box = r?.parentElement; if (!r || !box) return null; const b = box.cloneNode(false) as HTMLElement, c = r.cloneNode(true) as HTMLElement; b.append(c); document.documentElement.append(b); setTimeout(() => b.remove(), 900); return c; }, c = copy(this.root), f = copy(this.front); if (!c || !f) return;
    const seen = this.notes.filter((n) => n.o > 0.05 && n.is !== 'away'), copies = [...f.querySelectorAll<HTMLElement>('.i0-note')]; c.querySelectorAll('.i0-cover,.i0-ring,.i0-wind').forEach((e) => e.remove());
    const css = getComputedStyle(document.documentElement), go = () => { const x = (parseFloat(css.getPropertyValue('--l6-x')) || 0) / this.k - this.x0 || 540, y = (parseFloat(css.getPropertyValue('--l6-y')) || 0) / this.k || this.mid, o = { duration: 460, easing: 'cubic-bezier(.55,0,.85,.35)', fill: 'forwards' as const };
      seen.forEach((n, i) => copies.find((x) => x.dataset.note === n.key)?.animate([{ transform: n.e.style.transform, opacity: n.o }, { opacity: n.o, offset: 0.8 }, { transform: `translate3d(${px(x - n.w / 2)},${px(y - n.h / 2)},0) rotate(${n.bend * 200}deg) scale(.05)`, opacity: 0 }], { ...o, delay: i * 22 }));
      c.querySelectorAll<HTMLElement>('.i0-words,.i0-near').forEach((e) => { e.style.transformOrigin = `${px(x)} ${px(y - (parseFloat(e.style.top) || 0))}`; e.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: 0.7 }, { transform: 'scale(.04)', opacity: 0 }], o); });
    }; requestAnimationFrame(() => requestAnimationFrame(go));
  }

  // ── the light ──
  /** It goes there. `w`: how quick (9 calm, 16 quick), `damp`: under 0.7 it swings over. */
  goes(s: Partial<Spot>, w = 9, damp = 0.75): void { Object.assign(this.to, s); this.w = w; this.damp = damp; }
  /** Something hits it. */ kick(x: number, y: number, r = 0): void { this.v.x += x; this.v.y += y; this.v.r += r; }
  looks(e: { x: number; y: number } | string | null, person = false): void { this.eye = e; this.person = person; }
  is(what: 'rest' | 'greets' | 'thinks' | 'listens' | 'talks'): void { light.is(what); }
  shakes(n: number): void { this.quake = Math.max(this.quake, n); }
  /** Whoever goes by out there, it follows with its eyes: nothing calls louder. */
  private eyes(): { x: number; y: number } | null {
    const p = this.person ? see.eyes() : null; if (p) return p; const e = this.eye; if (typeof e === 'string') { const n = this.by.get(e); if (!n) return null; const dx = n.x - this.at.x, dy = n.y - this.at.y, l = Math.hypot(dx, dy) || 1; return { x: (dx / l) * 1.2, y: (dy / l) * 1.6 }; } return e;
  }
  /** It knocks at the glass, from inside. */
  knock(): void { this.kick(0, 0, 900); this.shakes(9); this.root?.querySelectorAll<HTMLElement>('.i0-ring').forEach((e, i) => { const at = `translate(${px(this.at.x)},${px(this.at.y)})`; e.animate([{ transform: `${at} scale(.35)`, opacity: 0.9 }, { transform: `${at} scale(${1.15 + i * 0.3})`, opacity: 0 }], { duration: 620, delay: i * 90, easing: 'cubic-bezier(.1,.7,.3,1)' }); }); }

  /** Where it stands while Kleegr is there: at the left, as in every other act. */ get beside(): Spot { const h = this.sign - this.foot; return { x: 200, y: this.foot + h * 0.52, r: Math.min(132, h * 0.36) }; }

  // ── the big words ──
  /** One short line, or two (\n). On top, or low: under Kleegr. '' takes it away. */
  say(text: string, o: { /** Kleegr stands above: the words beside the light. */ low?: boolean; most?: number } = {}): void {
    const root = this.root; if (!root) return; for (const old of [this.words, this.low]) if (old) { const l = old; l.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-34px)' }], { duration: 130, fill: 'forwards' }); setTimeout(() => l.remove(), 140); } this.words = this.low = null; if (!text) return;
    const p = document.createElement('p'); p.className = 'i0-words'; for (const line of text.split('\n')) { const s = document.createElement('span'); line.split(' ').forEach((w, i) => { if (i) s.append(' '); const b = document.createElement('b'); b.textContent = w; s.append(b); }); p.append(s); }
    const size = 100; p.style.fontSize = px(size); root.append(p); const wide = Math.max(...[...p.querySelectorAll('b')].map(() => 1), 1) && Math.max(...[...p.children].map((s) => { const l = [...s.children] as HTMLElement[], a = l[0], z = l[l.length - 1]; return z.offsetLeft + z.offsetWidth - a.offsetLeft; })) * (1080 / (root.offsetWidth || 1080)), font = Math.min(o.most ?? (o.low ? 116 : 210), (size * (o.low ? 640 : 996)) / (wide || 996)), lines = p.children.length;
    p.style.fontSize = px(font); p.style.top = px(o.low ? this.beside.y - font * 1.02 * lines * 0.5 : this.top + 22); p.toggleAttribute('data-low', !!o.low); if (o.low) this.low = p; else this.words = p; p.querySelectorAll('b').forEach((b, i) => b.animate([{ transform: 'translateY(46%) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, delay: i * 65, easing: land, fill: 'backwards' }));
  }

  // ── the pieces: messages, days, a bill ──
  /** How far down in the free room between the big words and "Talk to me": 0 to 1. */ y(f: number): number { const a = this.top + 400, b = this.sign - 60; return a + (b - a) * f; }
  /** One comes from its side (or out of the light) and stays there. `hits`: it touches the light on the way. */
  comes(key: string, at: At, side: Side = 'l', hits = false): void { const n = this.by.get(key); if (!n) return; n.home = { rot: 0, s: 1, ...at }; const L = this.at; Object.assign(n, { is: 'in', t: 0, hits, o: 1, vx: 0, vy: 0, rot: n.home.rot * 3, s: n.home.s, x: side === 'l' ? -n.w * 0.6 : side === 'r' ? 1080 + n.w * 0.6 : at.x, y: side === 't' ? -n.h * 2 : side === 'b' ? this.H + n.h * 2 : at.y - 40 }); if (side === 'light') Object.assign(n, { x: L.x, y: L.y, s: 0.1, rot: n.bend * 20 }); }
  /** It goes somewhere else. */ moves(key: string, at: Partial<At>): void { const n = this.by.get(key); if (n) Object.assign(n.home, at); }
  /** It says something else now: one word of it turns over. */ turns(key: string, what: string, words: string): void { const e = this.by.get(key)?.e.querySelector<HTMLElement>(`[data-w="${what}"]`); if (!e) return; e.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(90deg)' }], { duration: 130, easing: 'ease-in' }); setTimeout(() => { e.textContent = words; e.animate([{ transform: 'rotateX(-90deg)' }, { transform: 'none' }], { duration: 260, easing: land }); }, 130); }
  /** The same without a turn. */ turnsTo(key: string, what: string, words: string): void { const e = this.by.get(key)?.e.querySelector<HTMLElement>(`[data-w="${what}"]`); if (e) e.textContent = words; }
  /** It opens where another one stood. */ puts(key: string, at: At, was: string): void { const n = this.by.get(key), o = this.by.get(was); if (!n) return; n.home = { rot: 0, s: 1, ...at }; Object.assign(n, { is: 'there', t: 0, hits: false, o: 1, vx: 0, vy: 0, rot: 0, s: 0.5, x: o?.x ?? at.x, y: o?.y ?? at.y }); if (o) o.is = 'away'; }
  /** How it looks now: 'told', 'paid'. */ flag(key: string, is: string): void { const e = this.by.get(key)?.e; if (e) e.dataset.is = is; }
  /** Into the light, one after the other. */
  sucks(gap = 0.13): void { this.notes.filter((n) => n.is === 'in' || n.is === 'there').forEach((n, i) => { Object.assign(n, { is: 'sucked', t: 0, wait: i * gap, from: { x: 0, y: 0, s: 0, rot: 0 } }); }); this.wind(); }
  private wind(): void { this.root?.querySelectorAll<HTMLElement>('.i0-wind').forEach((e, i) => { const a = i * 2.4, c = Math.cos(a), s = Math.sin(a), far = 720 + (i % 4) * 90, at = (d: number) => `translate(${px(this.at.x + c * d)},${px(this.at.y + s * d)}) rotate(${a + Math.PI}rad)`; e.animate([{ transform: `${at(far)} scaleX(.4)`, opacity: 0 }, { opacity: 0.6, offset: 0.35 }, { transform: `${at(260)} scaleX(1.2)`, opacity: 0 }], { duration: 700, delay: (i % 8) * 130, easing: 'cubic-bezier(.5,0,.9,.6)' }); }); }
  /** Out of the light, to that place, and there it is what stands there. */
  blows(key: string, to: { x: number; y: number; w: number }, then: () => void): void { const n = this.by.get(key); if (!n) { then(); return; } Object.assign(n, { is: 'blown', t: 0, wait: 0, o: 1, rot: 0, long: 0.42, from: { x: this.at.x, y: this.at.y - this.at.r * 0.7, s: 0.14, rot: n.bend * 16 }, to, then }); this.kick(n.bend * 30, 260, -300); }
  /** From where it stands into the real page, onto the thing it is there. */
  lands(key: string, id: string, then?: () => void): boolean { const n = this.by.get(key), e = typeof document === 'undefined' ? null : document.querySelector(`[data-shell] main [data-id="${id}"]`), r = this.stood(e); if (!n) return false; if (!r || r.w < 6) { n.is = 'away'; then?.(); return false; } Object.assign(n, { is: 'blown', t: 0, wait: 0, long: 0.75, from: { x: n.x, y: n.y, s: n.s, rot: n.rot }, to: { x: r.x + r.w / 2, y: r.y + r.h / 2, w: r.w }, then }); return true; }

  // ── the inbox, close, and then as a part of all of Kleegr ──
  /** Top and foot of the room in which the inbox stands close. */ private get room(): [number, number] { return [this.top + 232, this.sign - 330]; }
  private get closeUp() { const [a] = this.room, x = (1080 - ROW.w * CLOSE) / 2 - ROW.x * CLOSE, y = 16 - ROW.y * CLOSE; return { x, y, row: { x: 540, y: a + 16 + (ROW.h * CLOSE) / 2, w: ROW.w * CLOSE } }; }
  /** Where the first row stands on the glass, close. */ get first() { return this.closeUp.row; }
  opens(): void { if (!this.root) return; const [a, b] = this.room, c = this.closeUp; this.near.style.top = px(a); this.near.style.height = px(b - a); this.near.removeAttribute('data-open'); this.list.getAnimations?.().forEach((x) => x.cancel()); this.list.style.transform = `translate(${px(c.x)},${px(c.y)}) scale(${CLOSE})`; this.near.toggleAttribute('data-on', true); this.near.animate([{ opacity: 0, transform: 'translateY(90px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' }); }
  /** White over Kleegr, while its page is put there. */
  hides(on: boolean): void { if (!this.root) return; const s = this.cover.style; s.top = px(this.top - 2); s.height = px(this.foot - this.top + 4); this.cover.getAnimations?.().forEach((x) => x.cancel()); this.cover.toggleAttribute('data-on', on); }
  /** And off again, softly. */ bares(): void { if (this.root) this.cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, fill: 'both' }); }
  /** The real inbox on the real page: where it is on the glass right now. */
  inbox(): { x: number; y: number; s: number; row: { x: number; y: number; w: number } } | null { const e = typeof document === 'undefined' ? null : document.querySelector('[data-shell] [data-tour="conversations.list"]'), r = this.stood(e); if (!r || r.w < 20) return null; const s = r.w / LIST, x = r.x - 8 * s, y = r.y - 8 * s; return { x, y, s, row: { x: x + (ROW.x + ROW.w / 2) * s, y: y + (ROW.y + ROW.h / 2) * s, w: ROW.w * s } }; }
  /** One step back: the inbox was a part of it all the time. It shrinks to the very place where it stands on the page, and around it all of Kleegr is there. */
  back(): boolean {
    const to = this.inbox(); if (!this.root || !to) { this.hides(false); this.near?.removeAttribute('data-on'); return false; } const c = this.closeUp, top = this.room[0]; this.near.toggleAttribute('data-open', true); this.cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: 260, fill: 'both' });
    this.list.animate([{ transform: `translate(${px(c.x)},${px(c.y)}) scale(${CLOSE})`, opacity: 1 }, { opacity: 1, offset: 0.9 }, { transform: `translate(${px(to.x)},${px(to.y - top)}) scale(${to.s.toFixed(4)})`, opacity: 0 }], { duration: 980, easing: 'cubic-bezier(.6,0,.15,1)', fill: 'forwards' }); return true;
  }
  /** Nothing stands there any more but the light. */
  clears(): void { this.say(''); if (!this.root) return; this.near.removeAttribute('data-on'); this.near.removeAttribute('data-open'); this.list.getAnimations?.().forEach((x) => x.cancel()); this.hides(false); for (const n of this.notes) { n.is = 'away'; n.o = 0; delete n.e.dataset.is; } this.tremble = 0; useIdle.setState({ rows: [], chosen: null }); }

  // ── sixty times a second ──
  private runs(ms: number): void {
    const dt = Math.min(0.05, this.last ? (ms - this.last) / 1000 : 0.016); this.last = ms; this.t += dt; const a = this.at, v = this.v, o = this.to, w = this.w, d = 2 * this.damp * w, n = dt > 0.02 ? 2 : 1, q = dt / n;
    for (let j = 0; j < n; j++) for (const c of ['x', 'y', 'r'] as const) { v[c] += (w * w * (o[c] - a[c]) - d * v[c]) * q; a[c] += v[c] * q; }
    this.quake *= Math.exp(-dt * 7); const sh = this.quake + this.tremble, sx = sh * Math.sin(this.t * 61), sy = sh * Math.sin(this.t * 47 + 1), k = this.k; const at = (c: 'x' | 'y' | 'r') => a[c] + v[c] * LEADS[c][0] + (w * w * (o[c] - a[c]) - d * v[c]) * LEADS[c][1]; light.place({ x: (this.x0 + at('x') + sx) * k, y: (at('y') + sy) * k, r: Math.max(30, at('r')) * k });
    for (const x of this.notes) this.note(x, dt); if (useNear.getState().e && document.documentElement.classList.contains('l6-in-it')) near.rest(); /* what changed on a page nobody sees is nothing to point at */
  }
  private note(n: Note, dt: number): void {
    if (n.is === 'away' || n.is === 'inside') { if (n.o) n.o = 0; if (n.e.style.opacity !== '0') n.e.style.opacity = '0'; return; } n.t += dt; const L = this.at;
    if (n.is === 'in' || n.is === 'there') {
      const h = n.home, m = Math.min(1, dt * 8); n.vx += (95 * (h.x - n.x) - 15.5 * n.vx) * dt; n.vy += (95 * (h.y - n.y) - 15.5 * n.vy) * dt; n.x += n.vx * dt; n.y += n.vy * dt; n.rot += (h.rot - n.rot) * m; n.s += (h.s - n.s) * m;
      if (n.is === 'in' && Math.hypot(h.x - n.x, h.y - n.y) < 130) { n.is = 'there'; if (n.hits) { const lx = L.x - n.x, ly = L.y - n.y, l = Math.hypot(lx, ly) || 1; this.kick((lx / l) * 520, (ly / l) * 380, -90); } }
    } else if (n.is === 'sucked') {
      if (n.t < n.wait) { n.x += Math.sin(this.t * 60 + n.home.x) * 1.6; } else { if (!n.from.s) n.from = { x: n.x - L.x, y: n.y - L.y, s: n.s, rot: n.rot }; const u = Math.min(1, (n.t - n.wait) / 0.7), e = u * u * (0.4 + 0.6 * u), a = e * 2.7 * n.bend, c = Math.cos(a), s = Math.sin(a), f = n.from; n.x = L.x + (f.x * c - f.y * s) * (1 - e); n.y = L.y + (f.x * s + f.y * c) * (1 - e); n.s = f.s * (1 - 0.9 * e); n.rot = f.rot + n.bend * 190 * e; n.o = u > 0.94 ? (1 - u) / 0.06 : 1; if (u >= 1) { n.is = 'inside'; this.to.r += 14; this.kick(0, 0, 300); } }
    } else if (n.is === 'blown') {
      const f = n.from, u = Math.min(1, n.t / n.long), e = n.long > 0.5 ? (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2) : 1 - (1 - u) ** 3, s = (n.to.w / n.w) * 0.98; n.x = f.x + (n.to.x - f.x) * e + n.bend * Math.sin(Math.PI * u) * 46; n.y = f.y + (n.to.y - f.y) * e; n.s = f.s + (s - f.s) * e; n.rot = f.rot * (1 - e); if (u > 0.86 && n.then) { const t = n.then; n.then = undefined; t(); } if (u >= 1) { n.is = 'landed'; n.t = 0; }
    } else if (n.is === 'landed') { n.o = Math.max(0, 1 - n.t / 0.22); if (!n.o) n.is = 'away'; }
    const st = n.e.style; st.transform = `translate3d(${px(n.x - n.w / 2)},${px(n.y - n.h / 2)},0) rotate(${n.rot.toFixed(1)}deg) scale(${n.s.toFixed(3)})`; st.opacity = String(n.o);
  }
  /** For us and the checks. */ get now() { return { light: { ...this.at }, notes: this.notes.filter((n) => n.is !== 'away').map((n) => `${n.key} ${n.is}`), words: this.words?.textContent ?? this.low?.textContent ?? '', rows: useIdle.getState().rows.length }; }
}
export const scene = new Scene();
if (typeof window !== 'undefined') Object.assign(window, { klIdle: scene });
