/**
 * Lane 2 of the tall screen (Dec 24): three ways the whole 1080 x 1920 screen could look. Only on branch tall-2, nothing of it is in the demo.
 * Which one: `kleegrTall = 4 | 5 | 6` on the window before the page starts, or `kleegrTallSet(5)` while it runs. Without it the demo is what it was.
 */
import { create } from 'zustand';

export type Design = 0 | 4 | 5 | 6;
interface TallState { design: Design; /** the wall of trades is open (design 6) */ wall: boolean }
export const useTall = create<TallState>(() => ({ design: ((window as { kleegrTall?: Design }).kleegrTall ?? 0) as Design, wall: false }));
Object.assign(window, { kleegrTallSet: (design: Design) => useTall.setState({ design, wall: false }) });

/** Where Kleegr's own page stands on the glass, and how big it's drawn. Everything around it is ours, the page itself is the real one. */
export interface Place { x: number; y: number; w: number; h: number; zoom: number }
export const place = (d: Design, idle: boolean, wall: boolean): Place =>
  d === 4 ? { x: 0, y: 302, w: 1080, h: 1040, zoom: 1 }
  : d === 5 ? { x: 0, y: 1072, w: 1080, h: 692, zoom: 1 }
  : idle || wall ? { x: 0, y: 740, w: 1080, h: 1024, zoom: 1 }
  : { x: 0, y: 372, w: 1080, h: 1392, zoom: 1 };
