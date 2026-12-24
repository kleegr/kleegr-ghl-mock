/**
 * Lane 2 of the tall screen (Dec 24): three ways the whole 1080 x 1920 screen could look. Only on branch tall-2, nothing of it is in the demo.
 * Which one: `kleegrTall = 4 | 5 | 6` on the window before the page starts, or `kleegrTallSet(5)` while it runs. Without it the demo is what it was.
 */
import { create } from 'zustand';

export type Design = 0 | 4 | 5 | 6 | 7 | 8;
/** Design 5: the eight hours stand from here down, and the page opens under the hour that's open. */
export const DAY = { top: 204, row: 77, page: 690, rows: 8 };
interface TallState { design: Design; /** the wall of trades is open (design 6) */ wall: boolean }
export const useTall = create<TallState>(() => ({ design: ((window as { kleegrTall?: Design }).kleegrTall ?? 0) as Design, wall: false }));
Object.assign(window, { kleegrTallSet: (design: Design) => useTall.setState({ design, wall: false }) });

/** Design 8, on his real screen: it stands on the floor, so the lowest strip is at the knees. Everything to press ends at `end`, under it only quiet lines. */
export const OWN = { top: 300, end: 1700, start: (wall: boolean, keys: boolean) => (keys ? 1140 : wall ? 1132 : 1374) };
/** Where Kleegr's own page stands on the glass, and how big it's drawn. Everything around it is ours, the page itself is the real one. */
export interface Place { x: number; y: number; w: number; h: number; zoom: number }
export const place = (d: Design, idle: boolean, wall: boolean, hour = -1, /** design 8: the free demo is open, or the keys are out */ o: { signs?: boolean; keys?: boolean } = {}): Place =>
  d === 8 ? ({ x: 0, y: OWN.top, w: 1080, h: OWN.start((idle || wall) && !o.signs, !!o.keys) - OWN.top, zoom: o.signs ? 1.25 : 1 })
  : d === 4 ? { x: 0, y: 302, w: 1080, h: 1040, zoom: 1 }
  : d === 5 ? { x: 0, y: DAY.top + (hour < 0 ? DAY.rows : hour + 1) * DAY.row + 6, w: 1080, h: DAY.page, zoom: 1 }
  : d === 7 ? { x: 0, y: 1072, w: 1080, h: 692, zoom: 1 }
  : idle || wall ? { x: 0, y: 740, w: 1080, h: 1024, zoom: 1 }
  : { x: 0, y: 372, w: 1080, h: 1392, zoom: 1 };
