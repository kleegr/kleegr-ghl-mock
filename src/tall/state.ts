/**
 * Lane 2 of the tall screen (Dec 24): three ways the whole 1080 x 1920 screen could look. Only on branch tall-2, nothing of it is in the demo.
 * Which one: `kleegrTall = 4 | 5 | 6` on the window before the page starts, or `kleegrTallSet(5)` while it runs. Without it the demo is what it was.
 */
import { create } from 'zustand';

export type Design = 0 | 4 | 5 | 6 | 7 | 8 | 9;
/** Design 5: the eight hours stand from here down, and the page opens under the hour that's open. */
export const DAY = { top: 204, row: 77, page: 690, rows: 8 };
interface TallState { design: Design; /** the wall of trades is open (design 6) */ wall: boolean; /** he said something: the 16 fold away (design 8) */ talked: boolean }
export const useTall = create<TallState>(() => ({ design: ((window as { kleegrTall?: Design }).kleegrTall ?? 0) as Design, wall: false, talked: false }));
Object.assign(window, { kleegrTallSet: (design: Design) => useTall.setState({ design, wall: false }) });

/** Design 8, on his real screen: it stands on the floor, the picture begins about 27 inches up, 40 rows are an inch. Kleegr stands still whatever happens below it.
 *  0 the promotion, 258 what goes on, 320 Kleegr, 1250 the control, 1696 the last thing one presses (33 inches), below that one only reads. */
export const OWN = { top: 258, page: 320, low: 1250, press: 1696 };
/** Design 9, the calm room: the page is 1600 x 900 like on a computer, drawn smaller as a whole. Nothing to press below 1700. */
export const ROOM = { page: 556, high: 585, low: 1166 };
/** Where Kleegr's own page stands on the glass, and how big it's drawn. Everything around it is ours, the page itself is the real one. */
export interface Place { x: number; y: number; w: number; h: number; zoom: number }
export const place = (d: Design, idle: boolean, wall: boolean, hour = -1): Place =>
  d === 9 ? { x: 20, y: ROOM.page, w: 1040, h: ROOM.high, zoom: 0.65 }
  : d === 8 ? { x: 0, y: OWN.page, w: 1080, h: OWN.low - OWN.page, zoom: 1.1 }
  : d === 4 ? { x: 0, y: 302, w: 1080, h: 1040, zoom: 1 }
  : d === 5 ? { x: 0, y: DAY.top + (hour < 0 ? DAY.rows : hour + 1) * DAY.row + 6, w: 1080, h: DAY.page, zoom: 1 }
  : d === 7 ? { x: 0, y: 1072, w: 1080, h: 692, zoom: 1 }
  : idle || wall ? { x: 0, y: 740, w: 1080, h: 1024, zoom: 1 }
  : { x: 0, y: 372, w: 1080, h: 1392, zoom: 1 };
