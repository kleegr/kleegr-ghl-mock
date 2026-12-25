/**
 * What one sees of the canvas itself. The two tall lanes own this file and canvas.css: change what you like, the names and what they
 * get stay. Our own words here are the only ones on the screen: the line, the picks, the invitation. Nobody's sentence is written.
 */
import { Hand } from 'lucide-react';
import { usePress } from '@/frame/steady';
import type { Box } from './types';

/** The stack (tall lane 1's six pictures): the new piece lies in front, as wide as the canvas; the one or two before it lie behind it, a little narrower, and their heads look out above. FOOT stays free for the picks and the invitation, so nothing ever moves for them. */
export const EDGE = 40, FOOT = 170, TOP = 20, PEEK = 96, STEP = 22;
/** Boxes from the furthest behind to the one in front. Everything hangs at the top; what's below the front piece is --cv-low. */
export function places(W: number, H: number, n: number, foot = FOOT): Box[] {
  return Array.from({ length: n }, (_, i) => { const deep = (n - 1 - i) * STEP, y = TOP + i * PEEK; return { x: EDGE + deep, y, w: W - 2 * (EDGE + deep), h: i < n - 1 ? PEEK + 60 : H - y - foot }; });
}
/** Where the pile hangs: in the middle of the free space, together with the invitation right under it, not at the very top (on a tall screen the hand is lower). `low` = where the front piece ends. */
export const UNDER = 170;
export const down = (H: number, low: number, foot = FOOT) => Math.max(0, Math.round((H - foot - low - UNDER) / 2));
/** So much more stays free below while nobody talks: there her question is written. */
export const MUTE = 60;
/** The biggest a piece gets. */
export const MOST = 3;

function Pick({ say, go }: { say: string; go: (say: string) => void }) { return <button type="button" className="cv-pick" {...usePress(() => go(say))}>{say}</button>; }
/** The friendly line and the two or three things to pick (four at most, on the empty screen). Empty: big in the middle. With a piece there: only the picks, below it. */
export function Ask({ line, picks, empty, go, asks }: { line: string; picks: string[]; empty: boolean; go: (say: string) => void; /** Nobody talks: her question, small, over the picks. With the sound on it's written nowhere. */ asks?: string }) {
  return <div className={empty ? 'cv-ask cv-empty' : 'cv-ask cv-below'}>{empty ? <h1>{line}</h1> : asks ? <p>{asks}</p> : null}<div>{picks.slice(0, empty ? 4 : 3).map((p) => <Pick key={p} say={p} go={go} />)}</div></div>;
}
/** Big, under his own Kleegr at the end. */
export const PLAY = 'It\u2019s all real. Play.';
/** It's real: put a finger on it. Comes once, when the first piece rests, and goes at the first touch. */
export function Invite() { return <div className="cv-invite" aria-live="polite"><Hand strokeWidth={2.2} /><b>It&rsquo;s real. Touch it.</b></div>; }
