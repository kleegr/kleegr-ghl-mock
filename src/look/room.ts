/**
 * WHERE EVERYTHING STANDS, in units (1080 = the whole width of the glass). One layout, somebody there or not, and nothing in it ever moves (Chaim, Dec 27, 8:46 PM: "the logo on top, the QR code on top. The main system should always be in the center,
 * nothing else, just the main system ... and the AI should be at the bottom"). On top a thin strip with the logo and the code, under it the real Kleegr as it is, and at the bottom the face, one line, "Talk to me" and the field.
 */
import { bigger, place, type Desk, type Glass } from '@/frame/parts';
import { keys } from '@/versions/quiet/room';

export interface Box { x: number; y: number; w: number; h: number }
export interface Room { /** Where Kleegr ends. */ foot: number; face: { x: number; y: number; r: number }; /** The one line. */ says: Box; talk: Box; write: Box; /** The size of the letters in the button, and the biggest in the line. */ font: number; line: number }
/** On a glass wider than high the strip on top is ours, else it's the one of the frame (frame/parts.ts). */ export const HEAD = 104;
const box = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });

export function roomOf(H: number, phone: boolean, wide: boolean, full = 1080): Room {
  const up = keys.up && keys.below ? keys.up : 0;
  if (wide) { const end = H - (up ? up + 10 : 34), high = 96, bar = end - high, line = 66, top = bar - 10 - line, r = 92, left = 40 + 2 * r + 46, talk = box(left, bar, 420, high), write = box(left + 436, bar, Math.min(1080, full - left - 436 - 40), high); return { foot: top - 14, face: { x: 40 + r + 8, y: (top + end) / 2, r }, says: box(left + 6, top, full - left - 46, line), talk, write, font: 42, line: 42 }; }
  /* a phone is held, so it stands right at the edge (one fine line of small words has its place under it); the tall glass stands on the floor and all of it ends a hand's breadth higher */
  const tall = H >= 1900 && !phone, end = up ? H - up - 14 : tall ? 1846 : H - (phone ? 54 : 32), [line, talk_, write_, gap, font, most] = phone ? [106, 142, 132, 14, 58, 50] : [118, 118, 106, 14, 48, 46], high = line + gap + write_ + (up ? 0 : talk_ + gap), top = end - high, r = Math.min(high / 2 - 6, 200), left = 34 + 2 * r + (phone ? 40 : 44), w = 1046 - left;
  return { foot: keys.up && !up ? H - keys.up - 12 /* he writes into a field of Kleegr: it stands whole over the keys */ : top - 16, face: { x: 40 + r, y: top + high / 2, r }, says: box(left, top, w, line), talk: box(left, up ? H : top + line + gap, w, talk_), write: box(left, end - write_, w, write_), font, line: most };
}
bigger.by = () => 1;
/** The real Kleegr, all of the glass between the strip and the foot. On a phone it's as wide as a phone (then it is the real one of a phone, its menu comes from the left by its own button), everywhere else as wide as a computer. */
export const desk = ({ H, top, phone, wide, full = 1080 }: Glass): Desk => {
  const r = roomOf(H, phone, !!wide, full); if (wide) return { x: 0, y: HEAD, w: full, h: Math.max(300, r.foot - HEAD), W: Math.round(Math.max(1280, Math.min(1600, full * 0.6))) };
  const free = Math.max(0, full - 1080) / 2; return { x: -free, y: top, w: 1080 + 2 * free, h: Math.max(300, r.foot - top), W: phone ? 540 : 1240 };
};
/** Everything takes its place. */
export const settle = (): void => { place(); dispatchEvent(new Event('resize')); };
