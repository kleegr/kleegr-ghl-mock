/**
 * HOW THE REAL PAGE BUILDS ITSELF (Chaim, Dec 27: "The real Kleegr screens filling up by themselves, that's for sure"). Nothing here is drawn beside it: the page with everything on it stands there, its parts
 * are kept back (`veil`: a mark on <html>, build.css hides what has no `data-bwin` yet) and come one after another. The data is never touched for it. Whoever is cut in the middle calls `bare`: all of it stands there.
 */
export const all = (s: string, on: ParentNode | null | undefined = document): HTMLElement[] => (on ? [...on.querySelectorAll<HTMLElement>(s)] : []);
export const one = (s: string, on: ParentNode | null | undefined = document): HTMLElement | undefined => all(s, on)[0];
const root = () => document.documentElement, reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches;
/** From now on nobody sees the parts of this page that are still to be built. */
export const veil = (what: string): void => { all('[data-bwin]').forEach((e) => e.removeAttribute('data-bwin')); root().setAttribute('data-bw', what); };
/** All of it stands there. */
export const bare = (): void => { ends.splice(0).forEach((f) => f()); root().removeAttribute('data-bw'); };
/** What has to be put right when it's over, or cut: a number that still counts. */
const ends: (() => void)[] = [];
export const veiled = (what: string): boolean => root().getAttribute('data-bw') === what;
/** Whatever comes, comes on a spring: it goes a hair too far and settles. 0 to 1. */
export function spring(soft = 0.6, quick = 12, ms = 760, n = 26): number[] { const d = quick * Math.sqrt(1 - soft * soft); return Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * (ms / 1000); return i === n ? 1 : 1 - Math.exp(-soft * quick * t) * (Math.cos(d * t) + ((soft * quick) / d) * Math.sin(d * t)); }); }
const play = (e: Element, k: Keyframe[], o: KeyframeAnimationOptions) => { if (!reduced()) e.animate?.(k, { fill: 'backwards', easing: 'linear', ...o }); };
/** It's there from now on (its own coming goes on by itself). */
export const there = (e?: Element | null): void => { e?.setAttribute('data-bwin', ''); };

/** A thing unfolds from its upper edge, like a sign that's let down. */
export function unfold(e: HTMLElement, at = 0): void { const p = spring(0.46, 13, 900); e.style.transformOrigin = '50% 0'; play(e, p.map((x, i) => ({ transform: `perspective(620px) translateY(${(1 - x) * -26}px) rotateX(${(1 - x) * -88}deg)`, opacity: Math.min(1, i / 4) })), { duration: 900, delay: at }); }
/** It grows out of a point (0 to 1 of its own box). */
export function grow(e: HTMLElement, at = 0, o: { x?: number; y?: number; from?: number; ms?: number } = {}): void { const ms = o.ms ?? 640, p = spring(0.52, 15, ms), s = o.from ?? 0.35; e.style.transformOrigin = `${(o.x ?? 0.5) * 100}% ${(o.y ?? 0.5) * 100}%`; play(e, p.map((x, i) => ({ transform: `scale(${s + (1 - s) * x})`, opacity: Math.min(1, i / 5) })), { duration: ms, delay: at }); }
/** The edge glows for a moment: here something new stands. */
export const glow = (e: HTMLElement, at = 0, rgb = '124 58 237', ms = 1100): void => play(e, [{ boxShadow: `0 0 0 0 rgb(${rgb}/0), 0 0 0 0 rgb(${rgb}/0)` }, { boxShadow: `0 0 0 2.5px rgb(${rgb}/.95), 0 10px 44px 8px rgb(${rgb}/.42)`, offset: 0.2 }, { boxShadow: `0 0 0 0 rgb(${rgb}/0), 0 0 0 0 rgb(${rgb}/0)` }], { duration: ms, delay: at, fill: 'none', easing: 'ease-out' });
/** Words write themselves. */
export const writes = (e: HTMLElement | undefined, at = 0, ms?: number): void => { if (!e) return; const n = Math.max(4, (e.textContent ?? '').length); play(e, [{ clipPath: 'inset(-6px 100% -6px 0)' }, { clipPath: 'inset(-6px 0% -6px 0)' }], { duration: ms ?? Math.min(620, n * 34), delay: at, easing: `steps(${n},end)` }); };
/** A line draws itself, violet first, then in its own colour. */
export function draws(p: SVGPathElement, at = 0, ms = 260): void { const n = p.getTotalLength?.() ?? 0; if (!n) return; play(p, [{ strokeDasharray: `${n}`, strokeDashoffset: n, stroke: '#7c3aed', strokeWidth: 3 }, { strokeDasharray: `${n}`, strokeDashoffset: 0, stroke: '#7c3aed', strokeWidth: 3, offset: 0.5 }, { strokeDasharray: `${n}`, strokeDashoffset: 0 }], { duration: ms * 2, delay: at }); }

/** Where a thing stands, in its own points, seen from another one. */
const off = (e: HTMLElement, from: { x: number; y: number }) => { const r = e.getBoundingClientRect(), k = r.width / (e.offsetWidth || r.width || 1) || 1; return { x: (from.x - r.left - r.width / 2) / k, y: (from.y - r.top - r.height / 2) / k }; };
/** It's dealt onto the page like a card: out of the light (a point of the glass), over an arc, into its place. `slid`: so far the list will have moved to the right by then, in its own points. */
export function deal(e: HTMLElement, from: { x: number; y: number }, at = 0, o: { ms?: number; turn?: number; slid?: number } = {}): void {
  const ms = o.ms ?? 760, d = off(e, from), dx = d.x - (o.slid ?? 0), dy = d.y, n = 22, cx = dx * 0.3, cy = Math.min(dy * 0.35, 0) - 150, turn = o.turn ?? -22;
  play(e, Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = 1 - (1 - t) ** 3, q = 1 - p, x = q * q * dx + 2 * q * p * cx, y = q * q * dy + 2 * q * p * cy, s = 0.42 + 0.58 * p + 0.07 * Math.sin(Math.PI * p); return { transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(turn * q).toFixed(2)}deg) scale(${s.toFixed(3)})`, opacity: Math.min(1, t * 7) }; }), { duration: ms, delay: at });
}

/** The list goes to the side, softly. Over when it's there; somebody talks: it stands still. */
let sliding = 0;
export function slide(e: HTMLElement | undefined, to: number, ms: number, signal: AbortSignal): void {
  if (!e) return; const my = ++sliding, from = e.scrollLeft, by = Math.max(0, Math.min(to, e.scrollWidth - e.clientWidth)) - from, t0 = performance.now(); if (Math.abs(by) < 1) return;
  const step = () => { if (my !== sliding || signal.aborted) return; const p = Math.min(1, (performance.now() - t0) / ms), q = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2; e.scrollLeft = from + by * q; if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}
/** The numbers in here count up to what they are. */
export function counts(e: HTMLElement | undefined, ms: number, at = 0): void {
  if (!e || reduced() || typeof document.createTreeWalker !== 'function') return; const w = document.createTreeWalker(e, 4 /* only words */), l: { n: Text; full: string }[] = []; for (let n = w.nextNode(); n; n = w.nextNode()) if (/[1-9]/.test(n.nodeValue ?? '')) l.push({ n: n as Text, full: n.nodeValue! }); if (!l.length) return;
  let over = false; const put = (p: number) => l.forEach((x) => { const v = x.full.replace(/\d[\d,]*/g, (d) => Math.round(Number(d.replace(/,/g, '')) * p).toLocaleString('en-US')); if (x.n.nodeValue !== v) x.n.nodeValue = v; }), end = () => { if (over) return; over = true; l.forEach((x) => { x.n.nodeValue = x.full; }); }; ends.push(end); put(0);
  const t0 = performance.now() + at, step = () => { if (over) return; const p = Math.min(1, Math.max(0, (performance.now() - t0) / ms)); if (p >= 1) { end(); return; } put(1 - (1 - p) ** 2); requestAnimationFrame(step); }; requestAnimationFrame(step);
}
