/** HIS COLOR: the one of his business (account.color, each trade has its own) goes over every button, line and mark inside his Kleegr, as long as the small one stands there. The glass around it keeps its own. */
import { useLayoutEffect } from 'react';
import { useStore } from '@/store/useStore';

type Rgb = [number, number, number];
const rgb = (h: string): Rgb | null => { const m = /^#?([\da-f]{6})$/i.exec(h.trim()), n = m ? parseInt(m[1], 16) : NaN; return m ? [n >> 16, (n >> 8) & 255, n & 255] : null; };
const mix = (a: Rgb, b: Rgb, k: number): Rgb => a.map((v, i) => Math.round(v + (b[i] - v) * k)) as Rgb, WHITE: Rgb = [255, 255, 255], INK: Rgb = [16, 20, 38];
const lum = (c: Rgb) => { const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const lively = ([r, g, b]: Rgb): Rgb => {
  const hi = Math.max(r, g, b) / 255, lo = Math.min(r, g, b) / 255, d = hi - lo, l0 = (hi + lo) / 2, s0 = d ? d / (1 - Math.abs(2 * l0 - 1)) : 0, h = !d ? 230 : hi * 255 === r ? (((g - b) / 255 / d) * 60 + 360) % 360 : hi * 255 === g ? ((b - r) / 255 / d) * 60 + 120 : ((r - g) / 255 / d) * 60 + 240;
  const s = Math.min(0.86, 0.38 + 0.7 * s0), l = 0.47, a = s * Math.min(l, 1 - l), f = (n: number) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)];
};
/** The same color as on his own pages, only livelier, and white letters have to be read on it: it gets darker until they are. */
export function hueOf(hex: string): Record<string, string> | null {
  let c = rgb(hex); if (!c) return null; c = lively(c); for (let i = 0; i < 14 && 1.05 / (lum(c) + 0.05) < 5.2; i++) c = mix(c, INK, 0.07); const s = (x: Rgb) => x.join(' ');
  return { '--brand': s(c), '--brand-link': s(c), '--brand-soft': s(mix(c, WHITE, 0.91)), '--brand-line': s(mix(c, WHITE, 0.62)), '--brand-off': s(mix(c, WHITE, 0.62)), '--sidebar': s(mix(c, WHITE, 0.94)), '--hm-deep': s(mix(c, INK, 0.36)), '--hm-mid': s(mix(c, WHITE, 0.8)) };
}
const names = ['--brand', '--brand-link', '--brand-soft', '--brand-line', '--brand-off', '--sidebar', '--hm-deep', '--hm-mid'];
/** Worn by his small menu: it comes with it and goes with it. */
export function useHue(own = true): void {
  const hex = useStore((s) => s.account.color);
  useLayoutEffect(() => { const h = own ? hueOf(hex) : null, st = document.documentElement.style; if (!h) return; names.forEach((n) => st.setProperty(n, h[n])); return () => names.forEach((n) => st.removeProperty(n)); }, [hex, own]);
}
