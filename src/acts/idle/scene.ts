/**
 * ACT 0, NOBODY THERE (Chaim, Dec 27, 1:06 AM: "The light looks around and calls people over"; ACT0.md). The stage: where the light is, what flies, the big words. A stop (index.ts) only says
 * "now this happens", here it moves, sixty times a second, all of it by springs, so nothing fades like a slide. Seen from fifteen feet away and without a sound.
 * Units: 1080 is the width of the glass, y from its top.
 */
import { create } from 'zustand';
import type { Row } from '@/modules/conversations/more/inbox';
import { real } from '@/frame/eyes';
import { light } from '@/light';
import { see } from '@/see';

/** The rows of the inbox that stands close. */
export const useIdle = create<{ rows: Row[]; chosen: string | null }>(() => ({ rows: [], chosen: null }));
export interface Spot { x: number; y: number; r: number }
type Is = 'away' | 'in' | 'there' | 'sucked' | 'inside' | 'blown' | 'landed';
interface Note { e: HTMLElement; w: number; h: number; is: Is; t: number; wait: number; x: number; y: number; vx: number; vy: number; rot: number; s: number; o: number; home: { x: number; y: number; rot: number; s: number }; from: { x: number; y: number; s: number; rot: number }; hit: boolean; to: { x: number; y: number; w: number }; bend: number; then?: () => void }
/** Where each one ends up in the mess: x, how far down (0 to 1), how crooked, how big, from which side. */
const HOMES: [number, number, number, number, 'l' | 'r' | 't'][] = [[650, 0.03, 4, 1.06, 'r'], [345, 0.2, -5, 1, 'l'], [800, 0.33, 7, 0.96, 't'], [330, 0.8, 5, 0.94, 'l'], [700, 0.92, -4, 0.9, 'r'], [235, 0.5, -8, 0.92, 'l'], [390, 1.04, 6, 0.86, 'l'], [800, 0.66, -7, 0.94, 'r'], [250, 0.05, -9, 0.92, 't'], [590, 0.58, 3, 1.04, 'r']];
/** A list row in the inbox's own points: the inbox is 312 wide with its edge, a row 276, the first one 162 from the top. */
const ROW = { x: 20, y: 162, w: 276, h: 90 };
/** How close the inbox stands. */
const CLOSE = 3;
/** The light's own glide (light/ball.ts): it's told so far ahead that it is exactly where the spring wants it. */
const LEADS = 5;
const px = (n: number) => `${n.toFixed(1)}px`, land = 'cubic-bezier(.2,1.5,.4,1)';

class Scene {
  root: HTMLElement | null = null; /** The messages: they lie over the light and bury it. */ private front: HTMLElement | null = null; H = 1920; top = 172; foot = 1320; sign = 1630; private k = 1; private x0 = 0;
  private notes: Note[] = []; private cover!: HTMLElement; private near!: HTMLElement; private list!: HTMLElement; private words: HTMLElement | null = null; private low: HTMLElement | null = null;
  private frame = 0; private last = 0; private t = 0;
  private at: Spot = { x: 540, y: 900, r: 200 }; private v: Spot = { x: 0, y: 0, r: 0 }; private to: Spot = { x: 540, y: 900, r: 200 }; private w = 9; private damp = 0.75; private quake = 0; /** It shakes, as somebody who holds his breath. */ tremble = 0;
  /** Where it looks, -1 to 1. A number: at that message. 'dizzy'. null: where it likes, or at whoever goes by. */ private eye: { x: number; y: number } | number | 'dizzy' | null = null; private person = true; private near0 = { x: 0, y: 0 };
  /** So many are still in its belly. */ private belly = 0;

  // ── there, and gone ──
  mount(root: HTMLElement, front: HTMLElement): () => void {
    const all = <T extends HTMLElement>(q: string) => [...root.querySelectorAll<T>(q), ...front.querySelectorAll<T>(q)]; this.root = root; this.front = front; this.cover = all('.i0-cover')[0]; this.near = all('.i0-near')[0]; this.list = all('.i0-list')[0]; this.words = this.low = null; this.measures();
    const one = 1080 / (root.offsetWidth || 1080); this.notes = all('.i0-note').map((e, i) => { const h = HOMES[i] ?? [540, 0.5, 0, 0.8, 'l']; return { e, w: e.offsetWidth * one, h: e.offsetHeight * one, is: 'away', t: 0, wait: 0, x: 0, y: 0, vx: 0, vy: 0, rot: 0, s: h[3], o: 0, home: { x: h[0], y: h[1], rot: h[2], s: h[3] }, from: { x: 0, y: 0, s: 0, rot: 0 }, hit: false, to: { x: 0, y: 0, w: 0 }, bend: i % 2 ? 1 : -1 }; });
    this.at = { x: 540, y: this.mid, r: 200 }; this.to = { ...this.at }; this.v = { x: 0, y: 0, r: 0 }; this.eye = null; this.person = true; this.tremble = this.quake = this.belly = 0; light.eyes(() => this.eyes()); addEventListener('resize', this.measures); this.last = 0;
    const step = (ms: number) => { this.frame = requestAnimationFrame(step); this.moves(ms); }; this.frame = requestAnimationFrame(step);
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
      seen.forEach((n, i) => copies[Number(n.e.dataset.note)]?.animate([{ transform: n.e.style.transform, opacity: n.o }, { opacity: n.o, offset: 0.8 }, { transform: `translate3d(${px(x - n.w / 2)},${px(y - n.h / 2)},0) rotate(${n.bend * 200}deg) scale(.05)`, opacity: 0 }], { ...o, delay: i * 22 }));
      c.querySelectorAll<HTMLElement>('.i0-words,.i0-near').forEach((e) => { e.style.transformOrigin = `${px(x)} ${px(y - (parseFloat(e.style.top) || 0))}`; e.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: 0.7 }, { transform: 'scale(.04)', opacity: 0 }], o); });
    }; requestAnimationFrame(() => requestAnimationFrame(go));
  }

  // ── the light ──
  /** It goes there. `w`: how quick (9 calm, 16 quick), `damp`: under 0.7 it swings over. */
  goes(s: Partial<Spot>, w = 9, damp = 0.75): void { Object.assign(this.to, s); this.w = w; this.damp = damp; }
  /** Something hits it. */ kick(x: number, y: number, r = 0): void { this.v.x += x; this.v.y += y; this.v.r += r; }
  looks(e: { x: number; y: number } | number | 'dizzy' | null, person = false): void { this.eye = e; this.person = person; }
  is(what: 'rest' | 'greets' | 'thinks' | 'listens' | 'talks'): void { light.is(what); }
  shakes(n: number): void { this.quake = Math.max(this.quake, n); }
  /** Whoever goes by out there, it follows with its eyes: nothing calls louder. */
  private eyes(): { x: number; y: number } | null {
    const p = this.person ? see.eyes() : null; if (p) return p; const e = this.eye; if (e === 'dizzy') return { x: Math.cos(this.t * 11) * 1.1, y: Math.sin(this.t * 11) * 1.4 }; if (typeof e === 'number') { const n = this.notes[e]; if (!n) return null; const dx = n.x - this.at.x, dy = n.y - this.at.y, l = Math.hypot(dx, dy) || 1; return { x: (dx / l) * 1.2, y: (dy / l) * 1.6 }; } return e;
  }
  /** It knocks at the glass, from inside. */
  knock(): void { this.kick(0, 0, 900); this.shakes(9); this.root?.querySelectorAll<HTMLElement>('.i0-ring').forEach((e, i) => { const at = `translate(${px(this.at.x)},${px(this.at.y)})`; e.animate([{ transform: `${at} scale(.35)`, opacity: 0.9 }, { transform: `${at} scale(${1.15 + i * 0.3})`, opacity: 0 }], { duration: 620, delay: i * 90, easing: 'cubic-bezier(.1,.7,.3,1)' }); }); }

  // ── the big words ──
  /** One short line, or two (\n). On top, or low: under Kleegr. '' takes it away. */
  say(text: string, o: { low?: boolean; most?: number; y?: number } = {}): void {
    const root = this.root; if (!root) return; for (const old of [this.words, this.low]) if (old) { const l = old; l.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-34px)' }], { duration: 130, fill: 'forwards' }); setTimeout(() => l.remove(), 140); } this.words = this.low = null; if (!text) return;
    const p = document.createElement('p'); p.className = 'i0-words'; for (const line of text.split('\n')) { const s = document.createElement('span'); line.split(' ').forEach((w, i) => { if (i) s.append(' '); const b = document.createElement('b'); b.textContent = w; s.append(b); }); p.append(s); }
    const size = 100; p.style.fontSize = px(size); root.append(p); const wide = Math.max(...[...p.querySelectorAll('b')].map(() => 1), 1) && Math.max(...[...p.children].map((s) => { const l = [...s.children] as HTMLElement[], a = l[0], z = l[l.length - 1]; return z.offsetLeft + z.offsetWidth - a.offsetLeft; })) * (1080 / (root.offsetWidth || 1080)), font = Math.min(o.most ?? 210, (size * 996) / (wide || 996));
    p.style.fontSize = px(font); p.style.top = px(o.y ?? (o.low ? this.foot + 26 : this.top + 22)); if (o.low) this.low = p; else this.words = p; p.querySelectorAll('b').forEach((b, i) => b.animate([{ transform: 'translateY(46%) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, delay: i * 65, easing: land, fill: 'backwards' }));
  }

  // ── the messages ──
  /** One flies in from its side, hits whatever is in its way, and stays. */
  comes(i: number): void { const n = this.notes[i]; if (!n) return; const side = HOMES[i]?.[4] ?? 'l', y = this.down(n.home.y); const h = HOMES[i]; if (h) n.home = { x: h[0], y: h[1], rot: h[2], s: h[3] }; Object.assign(n, { is: 'in', t: 0, hit: false, o: 1, s: n.home.s, rot: n.home.rot * 4, x: side === 'l' ? -n.w * 0.6 : side === 'r' ? 1080 + n.w * 0.6 : n.home.x + 90, y: side === 't' ? -n.h * 2 : y - 130, vx: 0, vy: 0 }); }
  /** "Enough.": it stretches, and all of them jump away from it. */
  bursts(): void { for (const n of this.notes) if (n.is === 'there' || n.is === 'in') { const x = n.x - this.at.x, y = n.y - this.at.y, l = Math.hypot(x, y) || 1; n.vx += (x / l) * 2400; n.vy += (y / l) * 2100; n.home = { ...n.home, x: n.home.x + (x / l) * 260, y: n.home.y + (y / l) * 0.2, rot: n.home.rot * 2.2 }; } }
  private down(f: number): number { const a = this.top + 470, b = this.sign - 40; return a + (b - a) * f; }
  /** All of them into the light, one after the other. */
  sucks(): void { const l = this.notes.filter((n) => n.is === 'in' || n.is === 'there'); l.forEach((n, i) => { Object.assign(n, { is: 'sucked', t: 0, wait: i * 0.075 }); }); this.wind(true); }
  private wind(inward: boolean): void { this.root?.querySelectorAll<HTMLElement>('.i0-wind').forEach((e, i) => { const a = i * 2.4, c = Math.cos(a), s = Math.sin(a), far = 720 + (i % 4) * 90, at = (d: number) => `translate(${px(this.at.x + c * d)},${px(this.at.y + s * d)}) rotate(${a + Math.PI}rad)`; e.animate([{ transform: `${at(far)} scaleX(.4)`, opacity: 0 }, { opacity: 0.8, offset: 0.35 }, { transform: `${at(inward ? 260 : far)} scaleX(1.2)`, opacity: 0 }], { duration: 520, delay: (i % 8) * 110, easing: 'cubic-bezier(.5,0,.9,.6)' }); }); }
  /** It blows number i out. It lands where the first row stands, and there it is the row. */
  blows(i: number, to: { x: number; y: number; w: number }, then: () => void, small = false): void { const n = this.notes[i]; if (!n) { then(); return; } Object.assign(n, { is: 'blown', t: 0, wait: 0, o: 1, rot: 0, from: { x: this.at.x, y: this.at.y - this.at.r * 0.7, s: small ? 0.1 : 0.16, rot: n.bend * 24 }, to, then }); this.kick(n.bend * 60, small ? 160 : 420, small ? -120 : -460); this.belly = Math.max(0, this.belly - 1); }

  // ── the inbox, close, and then as a part of all of Kleegr ──
  /** Top and foot of the room in which the inbox stands close. */ private get room(): [number, number] { return [this.top + 232, this.sign - 330]; }
  private get closeUp() { const [a] = this.room, x = (1080 - ROW.w * CLOSE) / 2 - ROW.x * CLOSE, y = 16 - ROW.y * CLOSE; return { x, y, row: { x: 540, y: a + 16 + (ROW.h * CLOSE) / 2, w: ROW.w * CLOSE } }; }
  /** Where the first row stands on the glass, close. */ get first() { return this.closeUp.row; }
  opens(): void { if (!this.root) return; const [a, b] = this.room, c = this.closeUp; this.near.style.top = px(a); this.near.style.height = px(b - a); this.near.removeAttribute('data-open'); this.list.getAnimations?.().forEach((x) => x.cancel()); this.list.style.transform = `translate(${px(c.x)},${px(c.y)}) scale(${CLOSE})`; this.near.toggleAttribute('data-on', true); this.near.animate([{ opacity: 0, transform: 'translateY(90px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' }); }
  /** White over Kleegr, while its page is put there. */
  hides(on: boolean): void { if (!this.root) return; const s = this.cover.style; s.top = px(this.top - 2); s.height = px(this.foot - this.top + 4); this.cover.getAnimations?.().forEach((x) => x.cancel()); this.cover.toggleAttribute('data-on', on); }
  /** The real inbox on the real page: where it is on the glass right now. */
  inbox(): { x: number; y: number; s: number; row: { x: number; y: number; w: number } } | null { const e = typeof document === 'undefined' ? null : document.querySelector('[data-shell] [data-tour="conversations.list"]'), r = this.stood(e); if (!r || r.w < 20) return null; const s = r.w / 300, x = r.x - 8 * s, y = r.y - 8 * s; return { x, y, s, row: { x: x + (ROW.x + ROW.w / 2) * s, y: y + (ROW.y + ROW.h / 2) * s, w: ROW.w * s } }; }
  /** One step back: the inbox was a part of it all the time. It shrinks to the very place where it stands on the page, and around it all of Kleegr is there. */
  back(): boolean {
    const to = this.inbox(); if (!this.root || !to) { this.hides(false); this.near?.removeAttribute('data-on'); return false; } const c = this.closeUp, top = this.room[0]; this.near.toggleAttribute('data-open', true); this.cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: 260, fill: 'both' });
    this.list.animate([{ transform: `translate(${px(c.x)},${px(c.y)}) scale(${CLOSE})`, opacity: 1 }, { opacity: 1, offset: 0.9 }, { transform: `translate(${px(to.x)},${px(to.y - top)}) scale(${to.s.toFixed(4)})`, opacity: 0 }], { duration: 980, easing: 'cubic-bezier(.6,0,.15,1)', fill: 'forwards' }); return true;
  }
  /** Nothing stands there any more but the light. */
  clears(): void { this.say(''); if (!this.root) return; this.near.removeAttribute('data-on'); this.near.removeAttribute('data-open'); this.list.getAnimations?.().forEach((x) => x.cancel()); this.hides(false); for (const n of this.notes) { n.is = 'away'; n.o = 0; } this.belly = 0; this.tremble = 0; useIdle.setState({ rows: [], chosen: null }); }

  // ── sixty times a second ──
  private moves(ms: number): void {
    const dt = Math.min(0.05, this.last ? (ms - this.last) / 1000 : 0.016); this.last = ms; this.t += dt; const a = this.at, v = this.v, o = this.to, w = this.w, d = 2 * this.damp * w, n = dt > 0.02 ? 2 : 1, q = dt / n;
    for (let j = 0; j < n; j++) for (const c of ['x', 'y', 'r'] as const) { v[c] += (w * w * (o[c] - a[c]) - d * v[c]) * q; a[c] += v[c] * q; }
    this.quake *= Math.exp(-dt * 7); const sh = this.quake + this.tremble, sx = sh * Math.sin(this.t * 61), sy = sh * Math.sin(this.t * 47 + 1), k = this.k; light.place({ x: (this.x0 + a.x + v.x / LEADS + sx) * k, y: (a.y + v.y / LEADS + sy) * k, r: Math.max(30, a.r + v.r / LEADS) * k });
    for (const x of this.notes) this.note(x, dt);
  }
  private note(n: Note, dt: number): void {
    if (n.is === 'away' || n.is === 'inside') { if (n.o) n.o = 0; if (n.e.style.opacity !== '0') n.e.style.opacity = '0'; return; } n.t += dt; const L = this.at;
    if (n.is === 'in' || n.is === 'there') {
      const hx = n.home.x, hy = this.down(n.home.y); n.vx += (150 * (hx - n.x) - 13 * n.vx) * dt; n.vy += (150 * (hy - n.y) - 13 * n.vy) * dt; n.x += n.vx * dt; n.y += n.vy * dt; n.rot += (n.home.rot - n.rot) * Math.min(1, dt * 9);
      if (!n.hit && Math.hypot(hx - n.x, hy - n.y) < 150) { n.hit = true; n.is = 'there'; const lx = L.x - n.x, ly = L.y - n.y, l = Math.hypot(lx, ly) || 1, f = Math.max(0, 1 - l / 900); this.kick((lx / l) * 2300 * f, (ly / l) * 1500 * f, -300 * f); this.shakes(7); for (const m of this.notes) if (m !== n && (m.is === 'there' || m.is === 'in')) { const mx = m.x - n.x, my = m.y - n.y, e = Math.hypot(mx, my) || 1, g = Math.max(0, 1 - e / 620); m.vx += (mx / e) * 900 * g; m.vy += (my / e) * 900 * g; } }
      if (n.is === 'there') n.y += Math.sin(this.t * 2.1 + n.home.x) * 0.35;
    } else if (n.is === 'sucked') {
      if (n.t < n.wait) { n.x += Math.sin(this.t * 60 + n.home.x) * 1.6; } else { if (!n.from.s) n.from = { x: n.x - L.x, y: n.y - L.y, s: n.s, rot: n.rot }; const u = Math.min(1, (n.t - n.wait) / 0.56), e = u * u * (0.4 + 0.6 * u), a = e * 2.7 * n.bend, c = Math.cos(a), s = Math.sin(a), f = n.from; n.x = L.x + (f.x * c - f.y * s) * (1 - e); n.y = L.y + (f.x * s + f.y * c) * (1 - e); n.s = f.s * (1 - 0.9 * e); n.rot = f.rot + n.bend * 190 * e; n.o = u > 0.94 ? (1 - u) / 0.06 : 1; if (u >= 1) { n.is = 'inside'; n.from = { x: 0, y: 0, s: 0, rot: 0 }; this.belly++; this.to.r += 15; this.kick(0, 0, 520); } }
    } else if (n.is === 'blown') {
      const f = n.from, u = Math.min(1, n.t / 0.3), e = 1 - (1 - u) ** 3, s = (n.to.w / n.w) * 0.98; n.x = f.x + (n.to.x - f.x) * e + n.bend * Math.sin(Math.PI * u) * 90 * (n.to.w / 828); n.y = f.y + (n.to.y - f.y) * e; n.s = f.s + (s - f.s) * e; n.rot = f.rot * (1 - e); if (u > 0.86 && n.then) { const t = n.then; n.then = undefined; t(); } if (u >= 1) { n.is = 'landed'; n.t = 0; }
    } else if (n.is === 'landed') { n.o = Math.max(0, 1 - n.t / 0.17); if (!n.o) { n.is = 'away'; n.from = { x: 0, y: 0, s: 0, rot: 0 }; } }
    const st = n.e.style; st.transform = `translate3d(${px(n.x - n.w / 2)},${px(n.y - n.h / 2)},0) rotate(${n.rot.toFixed(1)}deg) scale(${n.s.toFixed(3)})`; st.opacity = String(n.o);
  }
  /** For us and the checks. */ get now() { return { light: { ...this.at }, notes: this.notes.map((n) => n.is), words: this.words?.textContent ?? this.low?.textContent ?? '', rows: useIdle.getState().rows.length, belly: this.belly }; }
}
export const scene = new Scene();
if (typeof window !== 'undefined') Object.assign(window, { klIdle: scene });
