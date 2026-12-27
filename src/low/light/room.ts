/** Where everything is. In units: 1080 are the whole width of the glass. y from the top of the space under Kleegr, for the light too (above it: below 0). */
import type { View } from '@/director/types';
export interface Room { ball: { x: number; y: number; r: number }; /** Its lower edge. */ line: { y: number; font: number }; ask: { x: number; y: number; h: number; font: number }; sign: { x: number; y: number; h: number; font: number } }
/** `top`: where the space under Kleegr begins on the glass. `last`: nothing to press lower than this. */
export function roomOf(o: { H: number; last: number; top: number; phone: boolean; wide: boolean; view: View; /** Something stands there to be read. */ line: boolean }): Room {
  const { H, last, top, phone, wide, view, line: reads } = o; if (wide) { const r = Math.min(64, H * 0.27); return { ball: view === 'light' ? { x: 540, y: -330, r: 210 } : { x: 40 + r * 1.5, y: H / 2, r }, line: { y: 0, font: 26 }, ask: { x: 70 + r * 3, y: H / 2 - 40, h: 80, font: 30 }, sign: { x: 0, y: H / 2 - 40, h: 80, font: 26 } }; }
  const big = view === 'light', sign = { x: 540, h: phone ? 92 : 70, font: phone ? 44 : 33, y: 0 }, ask = { x: 540, h: big ? (phone ? 150 : 128) : phone ? 128 : 104, font: big ? (phone ? 62 : 52) : phone ? 54 : 42, y: 0 }; sign.y = last - sign.h; ask.y = sign.y - ask.h - (phone ? 18 : 14);
  const line = { font: big ? (phone ? 70 : 64) : phone ? 52 : 42, y: ask.y - (big ? 54 : phone ? 26 : 20) }, from = big ? 170 - top : 6, to = line.y - (big ? (phone ? 190 : 170) : reads ? (phone ? 122 : 100) : 0), high = to - from, r = Math.max(56, Math.min(big ? 330 : 170, high / (big ? 2.7 : 2.35)));
  return { ball: { x: 540, y: from + high / 2, r }, line, ask, sign };
}
