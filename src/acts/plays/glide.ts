/**
 * HOW THE GLASS LOOKS AT KLEEGR WHILE NOBODY IS THERE. The real page stands whole, then the glass goes slowly close to the one part that's meant, so its letters are read from six feet away. Only <body> is moved
 * (one transform, the graphics chip does it), a white frame around Kleegr's place keeps the rest of the glass clean. When somebody touches it: what he pressed is pressed first, where he saw it, then the page
 * goes back to its whole size and nothing of all this is left (html class `kl-idle`).
 */
import { real } from '@/frame/eyes';
import { SYS } from '@/frame/parts';

/** How long the way in takes, and the way back when somebody comes (ms). */
export const IN = 1300, BACK = 620;
const root = () => document.documentElement, num = (n: string) => parseFloat(root().style.getPropertyValue(n)) || 0;
interface Box { x: number; y: number; w: number; h: number }
/** Kleegr's own place on the glass, in pixels, as it stands without us; and how high the band with the line is. */
export const place = (): Box & { band: number } => { const k = num('--fr-k') || 1, z = num('--fr-z') || 1; return { x: (num('--fr-bx') + num('--fr-free')) * k, y: num('--fr-page-y') * k, w: num('--fr-w') * k * z, h: num('--fr-wh') * k * z, band: (SYS.wide ? 150 : SYS.phone ? 210 : 178) * k }; };
let z = 1, turn = 0, last = (): void => undefined;
function put(Z: number, X: number, Y: number, ms: number): void { z = Z; const s = root().style; s.setProperty('--id-ms', `${ms}ms`); s.setProperty('--id-z', Z.toFixed(4)); s.setProperty('--id-x', `${X.toFixed(1)}px`); s.setProperty('--id-y', `${Y.toFixed(1)}px`); }
const of = (e: Element): Box => { const r = real.rect(e); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
const around = (l: Element[]): Box | null => { let L = 1e9, T = 1e9, R = -1e9, B = -1e9; for (const e of l) { const r = of(e); if (r.w < 4 || r.h < 4) continue; L = Math.min(L, r.x); T = Math.min(T, r.y); R = Math.max(R, r.x + r.w); B = Math.max(B, r.y + r.h); } return R > L ? { x: L, y: T, w: R - L, h: B - T } : null; };

export interface Close { /** Never closer than this. */ most?: number; /** Of something high (a list, a column) only so much of it has to be seen, as a part of the window: the upper end, or with `low` the lower one. */ high?: number; low?: boolean; /** Of something wide only so much of it has to be seen, from its left edge (0 to 1). */ wide?: number; ms?: number }
export const glide = {
  /** All of the page, its upper edge right under the line. */
  whole(ms = 0): void { last = () => glide.whole(); turn++; root().classList.add('kl-idle'); put(1, 0, place().band, ms); },
  /** Close to these, together. Nothing there: it stays where it is. */
  to(what: (Element | null | undefined)[], o: Close = {}): void {
    last = () => glide.to(what, { ...o, ms: 0 });
    const r = around(what.filter((e): e is Element => !!e?.isConnected)); if (!r) return; const p = place(), B = of(document.body), W = p.w, H = p.h, see = H - p.band; if (B.w < 10) return;
    const f = { x: (r.x - B.x) / B.w, y: (r.y - B.y) / B.h, w: (r.w / B.w) * (o.wide ?? 1), h: r.h / B.h }, tall = Math.min(f.h * H, see * (o.high ?? 0.9)), Z = Math.max(1, Math.min(o.most ?? (SYS.wide ? 2 : 2.4), (0.94 * W) / (f.w * W), (0.88 * see) / tall)), cut = f.h * H * Z > see * 0.92;
    const X = Math.min(0, Math.max(W - W * Z, W / 2 - (f.x + f.w / 2) * W * Z)), Y = Math.min(p.band, Math.max(H - H * Z, cut ? (o.low ? H - see * 0.05 - (f.y + f.h) * H * Z : p.band + see * 0.05 - f.y * H * Z) : p.band + see / 2 - (f.y + f.h / 2) * H * Z)); put(Z, X, Y, o.ms ?? IN);
  },
  /** The tablet was turned: the same place, on the new glass. */
  again(): void { if (root().classList.contains('kl-idle')) last(); },
  /** Somebody is there. `pressed`: what his finger is on right now. It must not move away from under it, and when it was on its way itself (a card that flies to the next step), it's pressed all the same. */
  leaves(pressed: Element | null, over: () => void): void {
    last = () => undefined;
    let went = false; const my = ++turn, go = () => { if (went) return; went = true; off(); put(1, 0, 0, BACK); setTimeout(() => { if (my !== turn) return; /* it plays again already */ root().classList.remove('kl-idle'); for (const n of ['z', 'x', 'y', 'ms']) root().style.removeProperty(`--id-${n}`); over(); }, BACK + 40); };
    const lifts = (e: Event) => { const on = e.target as Node | null; if (e.type === 'click' && e.isTrusted && pressed?.isConnected && !pressed.contains(on)) { e.preventDefault(); e.stopImmediatePropagation(); pressed.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); } setTimeout(go, 60); }, off = () => { removeEventListener('click', lifts, true); removeEventListener('pointercancel', lifts, true); clearTimeout(t); }, t = setTimeout(go, pressed ? 900 : 0); if (pressed) { addEventListener('click', lifts, true); addEventListener('pointercancel', lifts, true); }
  },
};
