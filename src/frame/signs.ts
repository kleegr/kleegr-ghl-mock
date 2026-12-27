/** What she's busy with, told to the ball so that it can show it without a word: she does something, and now it's done. */
import { useCanvas } from '@/canvas/state';

export const signs = { /** her hand works, or a piece is on its way */ hand: false, comes: false, /** when the last thing was done */ done: -1e9, get does() { return this.hand || this.comes; } };
export const done = () => { signs.done = typeof performance === 'undefined' ? 0 : performance.now(); };
queueMicrotask(() => useCanvas.subscribe((s) => { signs.comes = s.on && s.stands.some((x) => x.where === 'big' && !x.there); })); // a moment later: the canvas may still be on its way in here
/** Where the ball is on the glass, for what comes out of it and goes back into it. */
export function ball(): { x: number; y: number } | null { const o = typeof document === 'undefined' ? null : document.querySelector?.('#kl-ai .orb'); if (!o) return null; const r = o.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }
if (typeof window !== 'undefined') Object.assign(window, { klSigns: { signs, done } });
