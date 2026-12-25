/**
 * What one sees of the canvas itself. The tall lanes own this file and canvas.css: change what you like, the names and what they get stay.
 * Our own words here are the only ones on the screen: the line, the picks, the invitation. Nobody's sentence is written.
 * The pieces lie like cards in a hand: the newest in front, in the middle and big; of the ones before only the upper edge, with its word out of his menu.
 */
import { usePress } from '@/frame/steady';
import type { Box } from './types';

/** How much of an older piece stays to be seen, and how many of them. */
export const EDGE = 40, STRIP = 88, BEHIND = 2;
/** Where the piece in front stands, in the canvas of W x H. Below it the invitation (only for the first one), then the picks: nothing ever moves for them. */
export function places(W: number, H: number, _n: number, edges: number, first = false, voice = true): Box[] {
  const top = (H > 1000 ? 130 : 20) + edges * STRIP; return [{ x: EDGE, y: top, w: W - 2 * EDGE, h: H - top - (first ? 300 : voice ? 114 : 114 + MUTE) }];
}
/** So much more stays free below while nobody talks: there her question is written (Low.tsx). */
export const MUTE = 64;
/** The biggest a piece gets: a small card doesn't fill the whole wall. */
export const MOST = 4;

/** The round apostrophe, as in print. */
const nice = (s: string) => s.replace(/'/g, '\u2019');
export function Pick({ say, go, free, late = 0 }: { say: string; go: (say: string) => void; free?: boolean; late?: number }) { return <button type="button" className={free ? 'cv-pick cv-free' : 'cv-pick'} style={{ animationDelay: `${late}s` }} {...usePress(() => go(say))}>{nice(say)}</button>; }
/** The empty screen: the friendly line, and the two or three wants. The ball stands above it (src/frame). */
export function Ask({ line, picks, knows, go }: { line: string; picks: string[]; /** He talked already. */ knows: boolean; go: (say: string) => void }) {
  return <div className="cv-ask" data-n={picks.length}>{!knows && <p>Tap and talk</p>}<h1>{nice(line)}</h1>{picks.slice(0, 4).map((x, i) => <Pick key={x} say={x} go={go} late={0.25 + i * 0.09} />)}</div>;
}
/** It's real: put a finger on it. Comes once, when the first piece rests, and goes at the first touch. The soft ring on the piece shows where. */
export function Invite() { return <><i className="cv-ring" aria-hidden /><p className="cv-invite" aria-live="polite">It&rsquo;s real. Touch it.</p></>; }
/** What he has already: the edges behind the piece in front. A press brings one back. */
export function Edges({ list, go }: { list: { id: number; label: string; Icon: React.ElementType }[]; go: (id: number) => void }) {
  return <>{list.map((x, i) => { const back = list.length - i; return <button key={x.id} type="button" className="cv-edge" style={{ ['--back' as string]: back, zIndex: i }} onClick={() => go(x.id)}><x.Icon strokeWidth={1.7} />{x.label}</button>; })}</>;
}
