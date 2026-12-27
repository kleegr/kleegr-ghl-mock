/** Where Kleegr stands while nobody is there: whole, always, right under the one line that says what's going on (he turned the close-ups down). The room for that line is taken by whoever lays out the glass (versions/quiet/room.ts). */
import { SYS } from '@/frame/parts';

const num = (n: string) => parseFloat(document.documentElement.style.getPropertyValue(n)) || 0;
/** So high the line over it is, in units. */
export const bandOf = (g: { wide?: boolean; phone?: boolean }): number => (g.wide ? 104 : g.phone ? 124 : 92);
/** Kleegr's own place on the glass, in pixels. */
export const place = () => { const k = num('--fr-k') || 1, z = num('--fr-z') || 1; return { x: (num('--fr-bx') + num('--fr-free')) * k, y: num('--fr-page-y') * k, w: num('--fr-w') * k * z, h: num('--fr-wh') * k * z, band: bandOf(SYS) * k }; };
