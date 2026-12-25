/**
 * One fine line, as wide as Kleegr, with the pearl in its middle: that's the AI. He talks and it runs in to the pearl, the AI talks and it runs
 * out from it, nobody talks and it breathes. It isn't decoration, it shows who's heard, so it moves on a Windows without animations too (his is one). Drawn by hand on a small canvas, a few thin strokes, so it's smooth without a good graphics card.
 */
import { useEffect, useRef } from 'react';
import type { State } from '@/assistant/talk';

export const W = 1000, H = 150, HOLE = 78, END = 88;
/** How much it moves in each state, how fast, and which way: 1 out from the pearl, -1 in to it. */
const HOW: Record<State, { a: number; w: number; to: number }> = { rest: { a: 0, w: 0.6, to: 1 }, listening: { a: 0.05, w: 1.2, to: -1 }, hearing: { a: 0.62, w: 6.4, to: -1 }, thinking: { a: 0.14, w: 4.2, to: 1 }, talking: { a: 0.8, w: 5.4, to: 1 } };
const STROKES = [{ up: 1, k: 1, off: 0, o: 0.95, thick: 2.4 }, { up: 0.62, k: 1.22, off: 1.1, o: 0.34, thick: 1.6 }, { up: -0.46, k: 0.84, off: 2.3, o: 0.2, thick: 1.6 }];

export function Voice({ state, level }: { state: State; level?: () => number }) {
  const ref = useRef<HTMLCanvasElement>(null), now = useRef({ state, level }); now.current = { state, level };
  useEffect(() => {
    const c = ref.current, g = c?.getContext?.('2d'); if (!c || !g) return;
    let f = 0, last = performance.now(), a = 0, phase = 0, w = 0.6, lit = 0, wide = 0;
    const tick = (t: number) => {
      f = requestAnimationFrame(tick); const dt = Math.min(0.2, (t - last) / 1000); last = t; const { state: s, level: l } = now.current, how = HOW[s], real = l?.() || 0;
      const px = Math.round(c.getBoundingClientRect().width * Math.min(2, devicePixelRatio || 1)); if (px && px !== wide) { wide = px; c.width = px; c.height = Math.round((px * H) / W); }
      const beat = s === 'talking' || s === 'hearing' ? (real > 0.02 ? 0.25 + 0.75 * real : 0.5 + 0.5 * Math.abs(Math.sin(t / 310) * Math.sin(t / 770 + 1))) : 1;
      a += (how.a * beat - a) * (1 - Math.exp(-dt * 6)); w += (how.w - w) * (1 - Math.exp(-dt * 3)); phase += dt * w * how.to; lit += ((s === 'rest' ? 0 : 1) - lit) * (1 - Math.exp(-dt * 4));
      const z = c.width / W, mid = H / 2; g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round';
      for (const side of [-1, 1]) for (const [i, k] of STROKES.entries()) {
        if (i && a < 0.02) continue; const L = W / 2 - HOLE - END, x0 = W / 2 + side * HOLE, x1 = W / 2 + side * (W / 2 - END), fade = g.createLinearGradient(x0, 0, x1, 0), rgb = (o: number) => `rgb(${Math.round(176 - 36 * lit)} ${Math.round(166 - 128 * lit)} ${Math.round(200 + 42 * lit)} / ${o})`;
        fade.addColorStop(0, rgb(k.o)); fade.addColorStop(0.55, rgb(k.o * 0.55)); fade.addColorStop(1, rgb(0)); g.strokeStyle = fade; g.lineWidth = i ? k.thick : 2 + 0.6 * lit; g.beginPath();
        for (let d = 0; d <= L; d += 5) { const u = d / L, env = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 1.5 * (1 - u * 0.45), y = mid - a * (H / 2 - 6) * k.up * env * (Math.sin(d * 0.034 * k.k - phase + k.off) * 0.72 + Math.sin(d * 0.019 * k.k - phase * 0.7 + k.off * 2) * 0.28); if (d) g.lineTo(x0 + side * d, y); else g.moveTo(x0, y); }
        g.stroke();
      }
    }; f = requestAnimationFrame(tick); return () => cancelAnimationFrame(f);
  }, []);
  return <canvas ref={ref} className="ln-voice" aria-hidden />;
}
