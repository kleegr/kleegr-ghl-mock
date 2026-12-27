/**
 * The character's place, for the lane that makes him (Chaim, Dec 26, 9:32 PM: "The character should be the main thing, nothing else"). He's one React component:
 *   import { enters } from '@/low/who/body';  enters(Him);        // once, as early as he likes; without him the place stays empty and clean
 * It's drawn into a box that begins where his room begins, with these numbers. All in units: 1080 are the whole width of the glass, one of them is `k` pixels. Nothing is cut off at the edge
 * of the box: he may wave, point up into Kleegr and walk over the whole width. Fingers go through the box, so whatever of him can be pressed says `pointer-events:auto` itself.
 * What the voice does and his mouth: `him` in @/assistant/him (TALK.md). What he points at: `stage.body` in @/shows/stage (SHOWS.md). Who stands in front: `see` in @/see (SEE.md).
 */
import type { ComponentType } from 'react';
import { create } from 'zustand';

export interface Room {
  /** The box: on a glass held up the whole space under Kleegr, on a computer the lower right corner, over Kleegr. */ w: number; h: number;
  /** Where he stands when he rests: the middle of his feet, from the left edge of the box and from its top. */ home: number; floor: number;
  /** As tall as he may be there, from the floor to the top of his head. */ tall: number;
  /** The small prompts stand there: from this x on to the right, between these two y. He may walk past them, but not rest on them. */ asks: { x: number; y: number; h: number };
  /** One unit in pixels. */ k: number; phone: boolean; wide: boolean;
}
const use = create<{ Body: ComponentType<Room> | null }>()(() => ({ Body: null }));
export const enters = (Body: ComponentType<Room> | null): void => use.setState({ Body });
export const useBody = (): ComponentType<Room> | null => use((s) => s.Body);
/** How it's shared out. `H`: how high the space is, `last`: nothing to press lower than this. */
export function roomOf(o: { H: number; last: number; phone: boolean; wide: boolean; k: number; asks: number }): Room & { top: number; left: number; ask: { w: number; h: number; gap: number; font: number } } {
  const { H, last, phone, wide, k } = o;
  if (wide) return { w: 460, h: 620, home: 230, floor: 612, tall: 560, asks: { x: 460, y: 0, h: 0 }, k, phone, wide, top: H - 620, left: -480 /* from the right edge */, ask: { w: 0, h: 74, gap: 16, font: 28 } };
  const ask = phone ? { w: 452, h: 116, gap: 26, font: 47 } : { w: 350, h: 84, gap: 20, font: 36 }, high = o.asks * ask.h + (o.asks - 1) * ask.gap, y = phone ? Math.max(40, last - high - 40) : Math.max(30, (last - high) / 2 + 20), x = 1080 - ask.w - (phone ? 30 : 44);
  return { w: 1080, h: H, home: x / 2 + 10, floor: H - (phone ? 60 : 50), tall: Math.min(H - (phone ? 120 : 90), phone ? 1300 : 940), asks: { x, y, h: high }, k, phone, wide, top: 0, left: 0, ask };
}
