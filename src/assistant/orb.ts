import { pace } from '@/frame/pace';
import { signs } from '@/frame/signs';
import type { State } from './talk';

const TURN = Math.PI * 2, DONE = 1300;
/** A drop of light that lives with the talk, and says without a word what goes on. It listens: soft rings run INTO it. It hears him: it jumps with his words. It thinks: a light runs
 * around it. It does something: the same light, quick, and the ball leans into it. Done: the ring closes and a tick stands in it for a second. It speaks: it moves like a mouth. Small and slow enough for a computer without a good graphics card. */
export class Orb {
  state: State = 'rest'; big = false; /** how loud the voice is right now */ level: (() => number) | null = null; private c: HTMLCanvasElement; private g: CanvasRenderingContext2D; private e = 0; private a = 0; private last = 0; private w = 0; private ground = '#2a1f9c';
  constructor(c: HTMLCanvasElement) { this.c = c; this.g = c.getContext('2d')!; const still = matchMedia('(prefers-reduced-motion:reduce)').matches; const tick = (t: number) => { if (t - this.last > (this.state === 'rest' && !this.big && !this.busy(t) ? (still ? 400 : 82) : pace.calm ? 60 : 32)) { /* 30 pictures a second while they talk, 12 while nobody does */ this.paint(t / 1000, Math.min(0.1, (t - this.last) / 1000)); this.last = t; } requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  size() { const w = this.c.parentElement!.clientWidth || 200, k = Math.min(2, devicePixelRatio || 1); const now = Math.min(420, Math.round(w * k)); /* it's soft light: more points than that nobody sees, and a weak computer pays for each */ this.ground = document.documentElement.classList.contains('kl-frame') ? '#5138d0' : '#2a1f9c'; /* small on the tall screen: finer without the dark edge */ if (now === this.w) return; this.w = now; this.c.width = this.c.height = now; }      // setting it clears it, so only when it really changed
  private busy(t: number) { return signs.does || t - signs.done < DONE; }
  kick() { this.e = Math.min(1, this.e + 0.45); }
  private paint(t: number, dt: number) {
    const { g, w } = this; if (!w) return; const s = this.state, real = this.level?.() || 0, talk = s === 'talking' && real > 0.02 ? 0.2 + 0.8 * real : s === 'talking' ? 0.35 + 0.35 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1)) + 0.2 * Math.abs(Math.sin(t * 11.7)) : 0; this.e += ((s === 'talking' ? talk : s === 'hearing' ? 0.25 : 0.08) - this.e) * Math.min(1, dt * (s === 'talking' ? 14 : 3.5)); this.a += dt * (signs.does ? 5.4 : s === 'thinking' ? 3.4 : s === 'talking' ? 1.1 : 0.45);
    const m = w / 2, r = w * (0.285 + 0.045 * this.e + (this.big ? 0.03 : 0) + (signs.does ? 0.008 * Math.sin(t * 9) - 0.008 : 0.006 * Math.sin(t * 1.6))); g.clearRect(0, 0, w, w); g.globalCompositeOperation = 'source-over';
    let q = g.createRadialGradient(m, m, r * 0.6, m, m, Math.min(m, r * (1.4 + 0.3 * this.e))); q.addColorStop(0, `rgba(108,84,255,${0.3 + 0.3 * this.e})`); q.addColorStop(1, 'rgba(120,110,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w);
    g.save(); g.beginPath(); for (let i = 0; i <= 72; i++) { const f = (i / 72) * Math.PI * 2, k = r * (1 + this.e * 0.09 * (Math.sin(f * 3 + t * 4.1) + 0.6 * Math.sin(f * 5 - t * 5.3))); g[i ? 'lineTo' : 'moveTo'](m + Math.cos(f) * k, m + Math.sin(f) * k); } g.closePath(); g.clip(); g.fillStyle = this.ground; g.fillRect(0, 0, w, w); g.globalCompositeOperation = 'lighter';
    ([['124,58,237', 0, 0.5, 1], ['37,99,235', 2.1, 0.55, -0.8], ['34,211,238', 4.2, 0.6, 1.3], ['217,120,255', 5.4, 0.62, -1.2]] as const).forEach(([c, p, d, v]) => { const x = m + Math.cos(this.a * v + p) * r * d, y = m + Math.sin(this.a * v * 1.13 + p) * r * d, z = r * (0.95 + 0.25 * this.e), h = g.createRadialGradient(x, y, 0, x, y, z); h.addColorStop(0, `rgba(${c},.85)`); h.addColorStop(1, `rgba(${c},0)`); g.fillStyle = h; g.fillRect(0, 0, w, w); });
    q = g.createRadialGradient(m - r * 0.35, m - r * 0.45, 0, m - r * 0.35, m - r * 0.45, r * 0.8); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); g.restore();
    // the ring around it. Everything stays inside of 0.345 of the picture: the bottom part cuts the ball out round (frame.css)
    const ring = (at: number, a: number, from = 0, to = TURN) => { g.strokeStyle = `rgba(105,56,239,${a})`; g.beginPath(); g.arc(m, m, Math.min(w * 0.343, r * at), from, to); g.stroke(); }, p = (t * 1000 - signs.done) / DONE; g.lineCap = 'round'; g.lineWidth = w * (signs.does || s === 'thinking' || (p >= 0 && p < 1) ? 0.018 : 0.011);
    if (p >= 0 && p < 1) {
      const fade = Math.min(1, (1 - p) * 4), draw = Math.min(1, p * 3.4), k = Math.min(1, Math.max(0, p * 3.4 - 0.5)); ring(1.12, 0.95 * fade, -TURN / 4, -TURN / 4 + TURN * draw);
      if (k) { g.fillStyle = `rgba(76,40,196,${0.62 * k * fade})`; g.beginPath(); g.arc(m, m, r, 0, TURN); g.fill(); const l = [[-0.36, 0.02], [-0.1, 0.27], [0.38, -0.25]].map(([x, y]) => [m + x * r, m + y * r]), a = Math.min(1, k * 2.4), b = Math.max(0, (k * 2.4 - 1) / 1.4); g.strokeStyle = `rgba(255,255,255,${fade})`; g.lineWidth = r * 0.15; g.lineJoin = 'round'; g.beginPath(); g.moveTo(l[0][0], l[0][1]); g.lineTo(l[0][0] + (l[1][0] - l[0][0]) * a, l[0][1] + (l[1][1] - l[0][1]) * a); if (b) g.lineTo(l[1][0] + (l[2][0] - l[1][0]) * b, l[1][1] + (l[2][1] - l[1][1]) * b); g.stroke(); }
    } else if (signs.does || s === 'thinking') { const at = t * (signs.does ? 7 : 3.6); for (let i = 0; i < 8; i++) ring(1.13, 0.1 + 0.11 * i, at + i * 0.24, at + (i + 1) * 0.24); }
    else if (s === 'listening' || s === 'hearing') for (const x of [0, 0.5]) { const f = (t * 0.55 + x) % 1; ring(1.2 - 0.18 * f, 0.62 * Math.sin(Math.PI * f)); }
    else if (s === 'rest') { const f = (t * 0.42) % 1; ring(1.04 + f * 0.16, (1 - f) * 0.45); }
  }
}
