/**
 * What one sees of the canvas itself. The tall lanes own this file and canvas.css: change what you like, the names and what they get stay.
 * Our own words here are the only ones on the screen: the line, the picks, the invitation. Nobody's sentence is written.
 * The pieces lie like cards in a hand: the newest in front, in the middle and big; of the ones before only the upper edge, with its word out of his menu.
 */
import { useLayoutEffect, useRef, useState } from 'react';
import { Arrow, Mark, Pen, small } from '@/frame/pen';
import { byPress } from '@/frame/steady';
import type { Box } from './types';

/** How much of an older piece stays to be seen, and how many of them. */
export const EDGE = 40, STRIP = 88, BEHIND = 2;
/** Where the piece in front stands, in the canvas of W x H. Below it the invitation (only for the first one), then the picks: nothing ever moves for them. */
export function places(W: number, H: number, _n: number, edges: number, voice = true): Box[] {
  const top = (H > 1000 ? 130 : 20) + edges * STRIP; return [{ x: EDGE, y: top, w: W - 2 * EDGE, h: H - top - (voice ? 136 : 136 + MUTE) }];
}
/** So much more stays free below while nobody talks: there her question is written, on two lines when it's long (Low.tsx). The first piece has it with a voice too: "it's real. touch it." stands there. */
export const MUTE = 172;
/** The biggest a piece gets: a small card doesn't fill the whole wall. */
export const MOST = 4;

/** The round apostrophe, as in print. */
const nice = (s: string) => s.replace(/'/g, '\u2019');
export function Pick({ say, go, free, late = 0 }: { say: string; go: (say: string) => void; free?: boolean; late?: number }) { return <button type="button" className={free ? 'cv-pick cv-free' : 'cv-pick'} data-long={say.length > 18 || undefined} style={{ animationDelay: `${late}s` }} {...byPress(() => go(say))}>{nice(say)}</button>; }
/** The words that count in what stands big: the pen marks them. */
const COUNT = /you want|your business|works the same way/i;
/** The empty screen, like the first page of his website: big black words with the marker, the pen's "tap and talk" at the ball (src/frame), and the two or three wants. */
export function Ask({ line, picks, knows, goes, go }: { line: string; picks: string[]; /** He talked already. */ knows: boolean; /** The first piece stands there: the words make room. */ goes?: boolean; go: (say: string) => void }) {
  const l = small(line), m = COUNT.exec(l);
  return <div className="cv-ask" data-n={picks.length} data-goes={goes || undefined}>{!knows && <div className="cv-tap"><Pen x="tap" at={0.5} /><Pen x="and talk" at={0.6} /><Arrow from={[128, 176]} to={[-34, 126]} bend={-0.3} at={1} /></div>}<h1 key={l} data-long={l.length > 30 || undefined}>{m ? <>{l.slice(0, m.index)}<Mark x={m[0]} />{l.slice(m.index + m[0].length)}</> : l}</h1>{picks.slice(0, 4).map((x, i) => <Pick key={x} say={x} go={go} late={0.25 + i * 0.09} />)}</div>;
}
/** It's real: put a finger on it. Comes once, when the first piece rests, and goes at the first touch. The pen's arrow goes up to the piece, and the piece answers with a ring, like the things on his website. */
export function Invite() {
  const box = useRef<HTMLParagraphElement>(null), [way, setWay] = useState<{ from: [number, number]; to: [number, number] } | null>(null);
  useLayoutEffect(() => { const e = box.current, h = e?.querySelector<HTMLElement>('.pen-hand'); if (!e || !h) return; const x = h.offsetLeft + h.offsetWidth, room = e.offsetWidth - x; setWay({ from: [x + 22, h.offsetTop + h.offsetHeight * (room > 200 ? 0.5 : 0.3)], to: [room > 200 ? Math.min(e.offsetWidth - 120, x + 190) : e.offsetWidth - 26, -44] }); }, []);
  return <><i className="cv-ring" aria-hidden /><p ref={box} className="cv-invite" aria-live="polite"><b>it&rsquo;s real.</b> <Pen x="touch it." at={0.45} />{way && <Arrow {...way} bend={0.3} at={0.8} wide={9} />}</p></>;
}
/** What he has already: the edges behind the piece in front. A press brings one back. */
export function Edges({ list, go }: { list: { id: number; label: string; Icon: React.ElementType }[]; go: (id: number) => void }) {
  return <>{list.map((x, i) => { const back = list.length - i; return <button key={x.id} type="button" className="cv-edge" style={{ ['--back' as string]: back, zIndex: i }} onClick={() => go(x.id)}><x.Icon strokeWidth={1.7} />{x.label}</button>; })}</>;
}
