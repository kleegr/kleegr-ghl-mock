/**
 * The storekeeper's place, for whoever makes him alive (Chaim, Dec 26, 10:43 PM: "Number 5"; the picture: demo-system/character/five/He, number 5.png). He's one React component:
 *   import { enters } from '@/low/who/body';  enters(Him);        // once, as early as he likes. Until then his still picture stands there (Still.tsx)
 * THE PICTURE'S OWN POINTS ARE THE MEASURE: `pic` says where the upper left corner of his picture (1152 x 1728) lies in the box, and how big one of its points is there. Whoever draws in those points
 * stands exactly right on every glass. The wall behind him and the counter to his left, his right and below are the page's (Shop.tsx); he draws himself, and the piece of the counter in his picture.
 * All in units: 1080 are the whole width of a glass held up, one unit is `k` pixels. Nothing is cut off at the edge of the box: he may point up into Kleegr. Fingers go through the box, so whatever of
 * him can be pressed says `pointer-events:auto` itself.
 * What the voice does and his mouth: `him` in @/assistant/him (TALK.md). What he points at: `stage.body` in @/shows/stage (SHOWS.md). Who stands in front: `see` in @/see (SEE.md).
 */
import type { ComponentType } from 'react';
import { create } from 'zustand';

/** His picture, in its own points: how big it is, where the top of his head is, the middle of him, and the counter's back edge and front edge in the middle. */
export const PIC = { W: 1152, H: 1728, HEAD: 246, MID: 590, BACK: 1532, FRONT: 1638 };
export interface Room {
  /** The box: on a glass held up the whole space under Kleegr, on a computer the lower right corner, over Kleegr. */ w: number; h: number;
  /** Where his picture lies in it: its corner, and how many units one of its points is. */ pic: { x: number; y: number; k: number };
  /** One unit in pixels. */ k: number; phone: boolean; wide: boolean;
}
/** Where the page puts what isn't he: the small prompts at both sides of his head (on a phone in rows over it), and the sign on his counter with "Talk to me". */
export interface Around { left: { x: number; w: number }; right: { x: number; w: number }; top: number; ask: { h: number; gap: number; font: number }; sign: { x: number; y: number; h: number; font: number }; says: number }
const use = create<{ Body: ComponentType<Room> | null }>()(() => ({ Body: null }));
export const enters = (Body: ComponentType<Room> | null): void => use.setState({ Body });
export const useBody = (): ComponentType<Room> | null => use((s) => s.Body);
/** How it's shared out. `H`: how high the space is, `last`: nothing to press lower than this, `full`: how wide the glass is (more than 1080 on a tablet). */
export function roomOf(o: { H: number; last: number; full: number; phone: boolean; wide: boolean; k: number }): Room & Around & { top0: number } {
  const { H, last, full, phone, wide, k } = o;
  if (wide) { const s = 0.42, h = H + 545, w = 540; return { w, h, pic: { x: w / 2 - PIC.MID * s, y: 545 + 14 - PIC.BACK * s, k: s }, k, phone, wide, top0: -545, left: { x: 24, w: 0 }, right: { x: 0, w: 0 }, top: 38, ask: { h: 74, gap: 16, font: 28 }, sign: { x: 24, y: 38, h: 74, font: 28 }, says: 0 }; }
  // as big as he fits: from the top of his head to a good piece of the counter's front
  const head = phone ? 300 : 34, s = Math.min((H - head - (phone ? 70 : 96)) / (PIC.FRONT - PIC.HEAD), phone ? 0.94 : 0.8), x = 540 - PIC.MID * s, y = head - PIC.HEAD * s, side = Math.min(60, Math.max(0, (full - 1080) / 2 - 10));
  const ask = phone ? { h: 104, gap: 22, font: 44 } : { h: 86, gap: 14, font: 33 }, from = 34 - side, l = x + 284 * s - 16, r = x + 890 * s + 16, sign = phone ? { h: 128, font: 54 } : { h: 100, font: 42 };
  return { w: 1080, h: H, pic: { x, y, k: s }, k, phone, wide, top0: 0, left: { x: from, w: l - from }, right: { x: r, w: 1080 - from - r }, top: phone ? 40 : 30, ask, sign: { ...sign, x: 540, y: Math.min(y + (PIC.BACK + 34) * s, last + 30) - sign.h }, says: 34 };
}
