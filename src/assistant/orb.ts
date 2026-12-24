import type { State } from './talk';

/** A drop of light that lives with the talk: calm when it listens, jumps with his words, turns while it thinks, moves like a mouth when it speaks. Small and slow enough for a computer without a good graphics card. */
export class Orb {
  state: State = 'rest'; big = false; /** how loud the voice is right now */ level: (() => number) | null = null; private c: HTMLCanvasElement; private g: CanvasRenderingContext2D; private e = 0; private a = 0; private last = 0; private w = 0;
  constructor(c: HTMLCanvasElement) { this.c = c; this.g = c.getContext('2d')!; const still = matchMedia('(prefers-reduced-motion:reduce)').matches; const tick = (t: number) => { if (t - this.last > (still ? 400 : 32)) { this.paint(t / 1000, Math.min(0.1, (t - this.last) / 1000)); this.last = t; } requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  size() { const w = this.c.parentElement!.clientWidth || 200, k = Math.min(2, devicePixelRatio || 1); const now = Math.round(w * k); if (now === this.w) return; this.w = now; this.c.width = this.c.height = now; }      // setting it clears it, so only when it really changed
  kick() { this.e = Math.min(1, this.e + 0.45); }
  private paint(t: number, dt: number) {
    const { g, w } = this; if (!w) return; const s = this.state, real = this.level?.() || 0, talk = s === 'talking' && real > 0.02 ? 0.2 + 0.8 * real : s === 'talking' ? 0.35 + 0.35 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1)) + 0.2 * Math.abs(Math.sin(t * 11.7)) : 0; this.e += ((s === 'talking' ? talk : s === 'hearing' ? 0.25 : 0.08) - this.e) * Math.min(1, dt * (s === 'talking' ? 14 : 3.5)); this.a += dt * (s === 'thinking' ? 3.4 : s === 'talking' ? 1.1 : 0.45);
    const m = w / 2, r = w * (0.285 + 0.045 * this.e + (this.big ? 0.03 : 0) + 0.006 * Math.sin(t * 1.6)); g.clearRect(0, 0, w, w); g.globalCompositeOperation = 'source-over';
    let q = g.createRadialGradient(m, m, r * 0.6, m, m, Math.min(m, r * (1.4 + 0.3 * this.e))); q.addColorStop(0, `rgba(108,84,255,${0.3 + 0.3 * this.e})`); q.addColorStop(1, 'rgba(120,110,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w);
    g.save(); g.beginPath(); for (let i = 0; i <= 72; i++) { const f = (i / 72) * Math.PI * 2, k = r * (1 + this.e * 0.09 * (Math.sin(f * 3 + t * 4.1) + 0.6 * Math.sin(f * 5 - t * 5.3))); g[i ? 'lineTo' : 'moveTo'](m + Math.cos(f) * k, m + Math.sin(f) * k); } g.closePath(); g.clip(); g.fillStyle = '#2a1f9c'; g.fillRect(0, 0, w, w); g.globalCompositeOperation = 'lighter';
    ([['124,58,237', 0, 0.5, 1], ['37,99,235', 2.1, 0.55, -0.8], ['34,211,238', 4.2, 0.6, 1.3], ['217,120,255', 5.4, 0.62, -1.2]] as const).forEach(([c, p, d, v]) => { const x = m + Math.cos(this.a * v + p) * r * d, y = m + Math.sin(this.a * v * 1.13 + p) * r * d, z = r * (0.95 + 0.25 * this.e), h = g.createRadialGradient(x, y, 0, x, y, z); h.addColorStop(0, `rgba(${c},.85)`); h.addColorStop(1, `rgba(${c},0)`); g.fillStyle = h; g.fillRect(0, 0, w, w); });
    q = g.createRadialGradient(m - r * 0.35, m - r * 0.45, 0, m - r * 0.35, m - r * 0.45, r * 0.8); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); g.restore();
    if (s === 'listening' || s === 'rest' || s === 'hearing') { const f = (t * 0.42) % 1; g.strokeStyle = `rgba(105,56,239,${(1 - f) * (s === 'rest' ? 0.45 : 0.6)})`; g.lineWidth = w * 0.008; g.beginPath(); g.arc(m, m, r * (1.06 + f * 0.55), 0, Math.PI * 2); g.stroke(); }
  }
}
