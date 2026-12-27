/** Where everything stands, in units (1080 = the whole width of the glass). Kleegr gets all there is; what's under it is one line and one bar. */
import { bigger, type Desk, type Glass } from '@/frame/parts';
import { isSmall } from '@/agents/small';

export interface Foot { /** The bar: its upper edge and how high it is. */ bar: number; high: number; /** The line over it. */ line: number; lineHigh: number; font: number; /** Where Kleegr ends. */ foot: number }
/** The tall touchscreen stands on the floor: nothing to press lower than 1720. A tablet and a phone are held, there the bar stands at the lower edge. */
export function footOf(H: number, phone: boolean): Foot {
  const f = phone ? 1.55 : 1, high = 124 * f, lineHigh = 104 * f, end = phone ? H - 26 : H >= 1900 ? 1720 : H - 26, bar = end - high, line = bar - 14 - lineHigh; return { bar, high, line, lineHigh, font: 48 * f, foot: line - 12 };
}
/** The list "We can also do this" stands between Kleegr and the bar, one row for each. Kleegr makes room for it. */
export const rows = { n: 0 }, ROW = 108, HEAD = 84;
export const listHigh = (phone: boolean): number => (rows.n ? ((rows.n > 1 ? HEAD : 24) + rows.n * ROW + 40) * (phone ? 1.4 : 1) : 0);
/** His small Kleegr has less in it, and all of it is bigger. */
bigger.by = () => (isSmall() ? 1.32 : 1);
export const desk = ({ H, top, phone }: Glass): Desk => ({ x: 0, y: top, w: 1080, h: footOf(H, phone).foot - top - listHigh(phone), W: isSmall() ? 880 : 1200 });
