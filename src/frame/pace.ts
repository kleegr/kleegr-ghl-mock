/**
 * How much this screen can take. A big touch screen often has the chip of an old phone, so what moves gets lighter there by itself: no soft
 * shadows, fewer things in the air at once, shorter ways. Nobody has to set anything. The first look at a new screen (/test/) writes down what
 * it measured, and while nothing moves we look again now and then.
 */
const KEY = 'kl.pace', CALM = 26, QUICK = 38;
let calm = false, seen = 60;
const root = () => (typeof document === 'undefined' ? null : document.documentElement);
/** Pictures a second. Between the two it stays what it was, so it never jumps back and forth. */
export function judge(fps: number): void { if (!(fps > 0)) return; seen = fps; calm = fps < CALM || (calm && fps < QUICK); root()?.classList?.toggle('kl-calm', calm); }
export const pace = { get calm() { return calm; }, get fps() { return seen; }, /** So many may fly at once. */ get most() { return calm ? 7 : 16; }, /** A way that takes so long on a quick screen. */ ms: (n: number) => (calm ? Math.round(n * 0.75) : n) };
function look(): void {
  if (typeof requestAnimationFrame === 'undefined' || document.hidden) return; const gaps: number[] = []; let last = 0;
  const step = (t: number) => { if (last) gaps.push(t - last); last = t; if (gaps.length < 45) { requestAnimationFrame(step); return; } const m = gaps.sort((a, b) => a - b)[gaps.length >> 1]; judge(Math.round((seen + 1000 / m) / 2)); try { localStorage.setItem(KEY, String(seen)); } catch { /* only for now, then */ } };
  requestAnimationFrame(step);
}
/** Once, from booth/index.tsx. */
export function watchPace(): void { if (typeof window === 'undefined' || !window.setInterval) return; try { judge(Number(localStorage.getItem(KEY))); } catch { /* it looks for itself */ } setTimeout(look, 5000); setInterval(look, 45_000); }
if (typeof window !== 'undefined') Object.assign(window, { klScreen: { pace, judge } });
