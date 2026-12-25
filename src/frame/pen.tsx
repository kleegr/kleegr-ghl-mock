/**
 * The one purple pen of his website (site.css, LOOK-SITE.md): it writes a short friendly line by hand, pulls the marker behind the words that
 * count, draws an oval around a thing, and its arrow points where to look. Each of them moves once and rests.
 */
import { Fragment, type CSSProperties } from 'react';
import { useStore } from '@/store/useStore';
import './site.css';

const t = (at: number, long?: number) => ({ '--at': `${at.toFixed(2)}s`, ...(long === undefined ? {} : { '--for': `${long.toFixed(2)}s` }) }) as CSSProperties;
/** Written word by word. Only for what one doesn't have to read to go on. */
export function Pen({ x, at = 0.1, className, style }: { x: string; at?: number; className?: string; style?: CSSProperties }) {
  let n = 0;
  return <span className={`pen-hand ${className ?? ''}`} style={style}>{x.split(' ').map((w, i) => { const s = t(at + n * 0.03, w.length * 0.03 + 0.05); n += w.length + 1; return <Fragment key={i}>{i > 0 && ' '}<span className="pen-word" style={s}>{w}</span></Fragment>; })}</span>;
}
/** The words that count, on the marker. */
export const Mark = ({ x, at = 0.5 }: { x: string; at?: number }) => <span className="pen-mark" style={t(at)}>{x}</span>;
/** Around whatever stands in the same box; `is`: how wide that box is to its height. No non-scaling-stroke here: with it Chrome measures the dash on the screen and only a piece of the line comes. */
export const Oval = ({ at = 0.3, wide = 7, is = 2.6, high = 130 }: { at?: number; wide?: number; is?: number; high?: number }) => { const x = (n: number) => +((n / 100) * is * high).toFixed(1), y = (n: number) => +((n / 100) * high).toFixed(1); return <svg className="pen-line pen-oval" viewBox={`0 0 ${x(100)} ${high}`} preserveAspectRatio="none" aria-hidden><path pathLength={1} strokeWidth={wide} style={t(at)} d={`M${x(85)} ${y(25)}C${x(60)} ${y(10)} ${x(20)} ${y(15)} ${x(10)} ${y(40)}C${x(0)} ${y(65)} ${x(20)} ${y(90)} ${x(60)} ${y(90)}C${x(90)} ${y(90)} ${x(100)} ${y(65)} ${x(95)} ${y(45)}C${x(92)} ${y(30)} ${x(75)} ${y(15)} ${x(60)} ${y(15)}`} /></svg>; };
/** A swing from one point to another, in the pixels of the box it stands in. `bend`: which way it swings, and how much. The head looks where the line ends. */
export function Arrow({ from, to, bend = 0.3, at = 0.6, wide = 8 }: { from: [number, number]; to: [number, number]; bend?: number; at?: number; wide?: number }) {
  const [x, y] = from, [u, v] = to, dx = u - x, dy = v - y, far = Math.hypot(dx, dy) || 1, cx = (x + u) / 2 - dy * bend, cy = (y + v) / 2 + dx * bend, a = Math.atan2(v - cy, u - cx), h = Math.min(40, 14 + far * 0.12);
  const wing = (w: number) => `${(u - h * Math.cos(a + w)).toFixed(1)} ${(v - h * Math.sin(a + w)).toFixed(1)}`, long = 0.35 + far / 900;
  return <svg className="pen-line" style={{ left: 0, top: 0, width: 1, height: 1 }} strokeWidth={wide} aria-hidden><path pathLength={1} style={t(at, long)} d={`M${x} ${y}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${u} ${v}`} /><path pathLength={1} style={t(at + long - 0.05, 0.22)} d={`M${wing(0.55)}L${u} ${v}L${wing(-0.55)}`} /></svg>;
}
/** As on his site: big words begin with a small letter. A name keeps its big one, and so does a sentence with an "I". */
export const small = (x: string) => (/\bI\b/.test(x) ? x : x.replace(/(^|[.?!]\s+)([A-Z])([\w\u2019']*)/g, (all, before: string, a: string, rest: string) => (named(a + rest) ? all : before + a.toLowerCase() + rest))).replace(/'/g, '\u2019');
/** Somebody he knows: a customer, or one of his people. */
const named = (w: string) => { const n = w.replace(/[\u2019']s$/, ''), s = useStore.getState(); return n === 'Kleegr' || s.contacts.some((c) => c.firstName === n || c.lastName === n) || s.users.some((u) => u.name.split(' ').includes(n)); };
