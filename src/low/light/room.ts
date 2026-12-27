/** Where everything is. In units: 1080 are the whole width of the glass. y from the top of the space under Kleegr, for the light too (above it: below 0). */
import type { View } from '@/director/types';
export interface Room { ball: { x: number; y: number; r: number }; /** Its lower edge. */ line: { y: number; font: number }; ask: { x: number; y: number; h: number; font: number }; sign: { x: number; y: number; h: number; font: number } }
/** `top`: where the space under Kleegr begins on the glass. `last`: nothing to press lower than this. */
export function roomOf(o: { H: number; last: number; top: number; phone: boolean; wide: boolean; view: View; /** Units left of the middle 1080, on a computer. */ side?: number }): Room {
  const { H, last, top, phone, wide, view } = o; if (wide) { const r = Math.min(64, H * 0.27); return { ball: view === 'light' ? { x: 540, y: -400, r: 210 } : { x: 40 + r * 1.3 - (o.side ?? 0), y: H / 2, r }, line: { y: 0, font: 26 }, ask: { x: 70 + r * 3, y: H / 2 - 40, h: 80, font: 30 }, sign: { x: 0, y: H / 2 - 40, h: 80, font: 26 } }; }
  if (view !== 'light') { // the light at the left, what it says beside it: what's read stands on one side, so the eye doesn't have to look for it
    const f = phone ? 1.24 : 1, r = phone ? 150 : 138, x = 412, sign = { x, h: 74 * f, font: 33 * f, y: last - 74 * f }, ask = { x, h: 104 * f, font: 40 * f, y: 0 }; ask.y = sign.y - ask.h - 8; /* beside its words, and its ring stays under Kleegr and the act's own strip */ return { ball: { x: 206, y: Math.min(ask.y + ask.h, H - r * 1.4), r }, line: { font: 43 * f, y: ask.y - 24 }, ask, sign };
  }
  const sign = { x: 540, h: phone ? 92 : 74, font: phone ? 46 : 36, y: 0 }, ask = { x: 540, h: phone ? 150 : 128, font: phone ? 62 : 52, y: 0 }; sign.y = last - sign.h; ask.y = sign.y - ask.h - (phone ? 18 : 14);
  const line = { font: phone ? 70 : 64, y: ask.y - 54 }, from = 170 - top, to = line.y - (phone ? 190 : 170), high = to - from, r = Math.min(330, high / 2.7);
  return { ball: { x: 540, y: from + high / 2, r }, line, ask, sign };
}
