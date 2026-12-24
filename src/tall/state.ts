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
/** Design 9, one light: Kleegr lies there whole, as on a laptop of 1536 x 864, only smaller. */
export const CALM = { page: 548, low: 1131 };
/** On the tall glass the browser is 1080 wide, but the page in the middle is a wide one. So what the styles do from a certain width on goes by the page's own width. */
const was = new Map<CSSMediaRule, string>();
export function wideAs(w: number) {
  const go = (l: CSSRuleList) => { for (const r of l) { if (r instanceof CSSMediaRule) { const t = was.get(r) ?? r.media.mediaText, m = /^\(min-width:\s*([\d.]+)px\)$/.exec(t); if (m) { was.set(r, t); r.media.mediaText = !w ? t : w >= Number(m[1]) ? 'all' : 'not all'; } go(r.cssRules); } } };
  for (const s of document.styleSheets) { try { go(s.cssRules); } catch { /* a sheet from somewhere else */ } }
}
/** Where Kleegr's own page stands on the glass, and how big it's drawn. Everything around it is ours, the page itself is the real one. */
export interface Place { x: number; y: number; w: number; h: number; zoom: number }
export const place = (d: Design, idle: boolean, wall: boolean, hour = -1, signs = false): Place =>
  d === 9 ? (signs ? { x: 0, y: CALM.page - 20, w: 1080, h: 1216 - CALM.page, zoom: 1.08 } : { x: 22, y: CALM.page, w: 1036, h: 583, zoom: 1036 / 1536 })
  : d === 8 ? { x: 0, y: OWN.page, w: 1080, h: OWN.low - OWN.page, zoom: 1.1 }
  : d === 4 ? { x: 0, y: 302, w: 1080, h: 1040, zoom: 1 }
  : d === 5 ? { x: 0, y: DAY.top + (hour < 0 ? DAY.rows : hour + 1) * DAY.row + 6, w: 1080, h: DAY.page, zoom: 1 }
  : d === 7 ? { x: 0, y: 1072, w: 1080, h: 692, zoom: 1 }
  : idle || wall ? { x: 0, y: 740, w: 1080, h: 1024, zoom: 1 }
  : { x: 0, y: 372, w: 1080, h: 1392, zoom: 1 };
