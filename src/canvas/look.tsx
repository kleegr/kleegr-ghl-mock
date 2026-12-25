/**
 * What one sees of the canvas itself. The two tall lanes own this file and canvas.css: change what you like, the names and what they
 * get stay. Our own words here are the only ones on the screen: the line, the picks, the invitation. Nobody's sentence is written.
 */
import { Hand } from 'lucide-react';
import { usePress } from '@/frame/steady';
import type { Box } from './types';

/** Where one piece stands, and where two stand, in the canvas of W x H. The strip below stays free for the picks and the invitation, so nothing ever moves for them. */
export const EDGE = 40, FOOT = 150, HEAD = 92;
export function places(W: number, H: number, n: number, shelf: boolean): Box[] {
  const top = shelf ? HEAD : EDGE, h = H - top - FOOT, w = W - 2 * EDGE, gap = 28;
  if (n < 2) return [{ x: EDGE, y: top, w, h }];
  if (h < w * 0.72) return [{ x: EDGE, y: top, w: (w - gap) * 0.42, h }, { x: EDGE + (w - gap) * 0.42 + gap, y: top, w: (w - gap) * 0.58, h }];
  return [{ x: EDGE, y: top, w, h: (h - gap) * 0.34 }, { x: EDGE, y: top + (h - gap) * 0.34 + gap, w, h: (h - gap) * 0.66 }];
}
/** The biggest a piece gets: a small card doesn't fill the whole wall. */
export const MOST = 2.9;

function Pick({ say, go }: { say: string; go: (say: string) => void }) { return <button type="button" className="cv-pick" {...usePress(() => go(say))}>{say}</button>; }
/** The friendly line and the two or three things to pick. Empty: big in the middle. With a piece there: only the picks, below it. */
export function Ask({ line, picks, empty, go }: { line: string; picks: string[]; empty: boolean; go: (say: string) => void }) {
  return <div className={empty ? 'cv-ask cv-empty' : 'cv-ask cv-below'}>{empty && <h1>{line}</h1>}<div>{picks.slice(0, 3).map((p) => <Pick key={p} say={p} go={go} />)}</div></div>;
}
/** It's real: put a finger on it. Comes once, when the first piece rests, and goes at the first touch. */
export function Invite() { return <div className="cv-invite" aria-live="polite"><Hand strokeWidth={2.2} /><b>Touch it. It&rsquo;s yours.</b></div>; }
/** What stands there already, small: his Kleegr so far. A press brings it back. */
export function Shelf({ list, go }: { list: { id: number; label: string; Icon: React.ElementType; on: boolean }[]; go: (id: number) => void }) {
  return <nav className="cv-shelf" aria-label="Your Kleegr so far">{list.map((x) => <button key={x.id} type="button" aria-pressed={x.on} onClick={() => go(x.id)}><x.Icon strokeWidth={1.8} />{x.label}</button>)}</nav>;
}
