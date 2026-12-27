/**
 * His place under Kleegr (Chaim, Dec 26, 11:14 PM: "I want to see him standing. I want to see him active, like he's looking for people", 11:24 PM: "it gotta be really energetic"). No counter any more:
 * a wall, a floor over the whole glass, and he on it. FAR: nobody is there, he stands there whole. NEAR: somebody talks to him, he has come up to the glass and is there from the waist up.
 * What he's made of, film clips and a live picture, and how one goes into the other without a jump: cast.ts. Somebody who draws him himself instead: `enters(Him)`, one React component that gets these
 * numbers. All in units: 1080 are the whole width of a glass held up, one unit is `k` pixels. Fingers go through the box.
 * What the voice does and his mouth: `him` in @/assistant/him (TALK.md). What he points at: `stage.body` in @/shows/stage (SHOWS.md). Who stands in front: `see` in @/see (SEE.md).
 */
import type { ComponentType } from 'react';
import { create } from 'zustand';

export interface Room {
  /** The box: on a glass held up the whole space under Kleegr, on a computer the lower right corner, over Kleegr. */ w: number; h: number;
  /** FAR: the middle between his feet, his height up to the top of his hat, and how far he may walk to both sides. */ floor: { x: number; y: number; tall: number; from: number; to: number };
  /** NEAR: the middle of his face, and where the top of his hat is. From there he goes down to the lower edge of the box. */ close: { x: number; top: number };
  /** Somebody talks to him: he's near. */ near: boolean;
  /** One unit in pixels. */ k: number; phone: boolean; wide: boolean;
}
/** Where the page puts what isn't he: the small prompts at both sides of his head (on a phone in rows over it), and "Talk to me". */
export interface Around { left: { x: number; w: number }; right: { x: number; w: number }; top: number; ask: { h: number; gap: number; font: number }; sign: { x: number; y: number; h: number; font: number }; says: number; /** Where the box begins, from the top of the space. */ top0: number }
const use = create<{ Body: ComponentType<Room> | null }>()(() => ({ Body: null }));
export const enters = (Body: ComponentType<Room> | null): void => use.setState({ Body });
export const useBody = (): ComponentType<Room> | null => use((s) => s.Body);
/** How it's shared out. `H`: how high the space is, `last`: nothing to press lower than this, `full`: how wide the glass is (more than 1080 on a tablet), `mute`: he's written to. */
export function roomOf(o: { H: number; last: number; full: number; phone: boolean; wide: boolean; k: number; near: boolean; mute?: boolean }): Room & Around {
  const { H, last, full, phone, wide, k, near, mute } = o;
  if (wide) { const w = 520, h = H + 545; return { w, h, floor: { x: w / 2, y: h - 24, tall: h - 60, from: 130 - (full - w) * 0.5, to: w - 130 }, close: { x: w / 2, top: 24 }, near, k, phone, wide, top0: -545, left: { x: 24, w: 0 }, right: { x: 0, w: 0 }, top: 38, ask: { h: 74, gap: 16, font: 28 }, sign: { x: 24, y: 38, h: 74, font: 28 }, says: 0 }; }
  const head = phone ? 290 : 34, y = H - (phone ? 80 : 40), side = Math.min(60, Math.max(0, (full - 1080) / 2 - 10)), from = 34 - side, ask = phone ? { h: 104, gap: 22, font: 44 } : { h: 86, gap: 14, font: 33 }, h = phone ? 128 : 100;
  const free = 540 - (near ? 252 : 215) - from; // beside his head, near it's bigger
  return { w: 1080, h: H, floor: { x: 540, y, tall: y - head, from: 190 - side, to: 890 + side }, close: { x: 540, top: head }, near, k, phone, wide, top0: 0, left: { x: from, w: free }, right: { x: 1080 - from - free, w: free }, top: phone ? 40 : 30, ask, says: 34,
    // near: on his chest, so it's in the middle. Far: beside his legs, he's narrow there
    sign: near || mute ? { x: 540, y: last - h + 14, h, font: phone ? 54 : 42 } : { x: from + (phone ? 200 : 152), y: last - h - (phone ? 10 : 20), h, font: phone ? 48 : 38 } };
}
