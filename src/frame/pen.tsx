/**
 * The one purple pen of his website (site.css, LOOK-SITE.md): it writes a short friendly line by hand, pulls the marker behind the words that
 * count, draws an oval around a thing, and its arrow points where to look. Each of them moves once and rests.
 */
import { Fragment, type CSSProperties } from 'react';
import './site.css';

const t = (at: number, long?: number) => ({ '--at': `${at.toFixed(2)}s`, ...(long === undefined ? {} : { '--for': `${long.toFixed(2)}s` }) }) as CSSProperties;
/** Written word by word. Only for what one doesn't have to read to go on. */
export function Pen({ x, at = 0.1, className, style }: { x: string; at?: number; className?: string; style?: CSSProperties }) {
  let n = 0;
  return <span className={`pen-hand ${className ?? ''}`} style={style}>{x.split(' ').map((w, i) => { const s = t(at + n * 0.03, w.length * 0.03 + 0.05); n += w.length + 1; return <Fragment key={i}>{i > 0 && ' '}<span className="pen-word" style={s}>{w}</span></Fragment>; })}</span>;
}
/** The words that count, on the marker. */
export const Mark = ({ x, at = 0.5 }: { x: string; at?: number }) => <span className="pen-mark" style={t(at)}>{x}</span>;
/** Around whatever stands in the same box. */
export const Oval = ({ at = 0.3, wide = 7 }: { at?: number; wide?: number }) => <svg className="pen-line pen-oval" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><path pathLength={1} vectorEffect="non-scaling-stroke" strokeWidth={wide} style={t(at)} d="M85 25C60 10 20 15 10 40C0 65 20 90 60 90C90 90 100 65 95 45C92 30 75 15 60 15" /></svg>;
/** A swing from one point to another, in the pixels of the box it stands in. `bend`: which way it swings, and how much. The head looks where the line ends. */
export function Arrow({ from, to, bend = 0.3, at = 0.6, wide = 8 }: { from: [number, number]; to: [number, number]; bend?: number; at?: number; wide?: number }) {
  const [x, y] = from, [u, v] = to, dx = u - x, dy = v - y, far = Math.hypot(dx, dy) || 1, cx = (x + u) / 2 - dy * bend, cy = (y + v) / 2 + dx * bend, a = Math.atan2(v - cy, u - cx), h = Math.min(40, 14 + far * 0.12);
  const wing = (w: number) => `${(u - h * Math.cos(a + w)).toFixed(1)} ${(v - h * Math.sin(a + w)).toFixed(1)}`, long = 0.35 + far / 900;
  return <svg className="pen-line" style={{ left: 0, top: 0, width: 1, height: 1 }} strokeWidth={wide} aria-hidden><path pathLength={1} style={t(at, long)} d={`M${x} ${y}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${u} ${v}`} /><path pathLength={1} style={t(at + long - 0.05, 0.22)} d={`M${wing(0.55)}L${u} ${v}L${wing(-0.55)}`} /></svg>;
}
/** As on his site: big words are small letters. A sentence with an "I" keeps its own. */
export const small = (x: string) => (/\bI\b/.test(x) ? x : x.toLowerCase()).replace(/'/g, '\u2019');
