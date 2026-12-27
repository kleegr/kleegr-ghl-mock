/** Where everything stands, in units (1080 = the whole width of the glass). Kleegr gets all there is; what's under it is one line and one bar. */
import type { Desk, Glass } from '@/frame/parts';

export interface Foot { /** The bar: its upper edge and how high it is. */ bar: number; high: number; /** The line over it. */ line: number; lineHigh: number; font: number; /** Where Kleegr ends. */ foot: number }
/** The tall touchscreen stands on the floor: nothing to press lower than 1720. A tablet and a phone are held, there the bar stands at the lower edge. */
export function footOf(H: number, phone: boolean): Foot {
  const f = phone ? 1.55 : 1, high = 124 * f, lineHigh = 78 * f, end = phone ? H - 26 : H >= 1900 ? 1720 : H - 26, bar = end - high, line = bar - 14 - lineHigh; return { bar, high, line, lineHigh, font: 44 * f, foot: line - 12 };
}
export const desk = ({ H, top, phone }: Glass): Desk => ({ x: 0, y: top, w: 1080, h: footOf(H, phone).foot - top, W: 1200 });
