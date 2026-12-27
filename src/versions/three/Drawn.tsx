/** The whole business in ONE stroke (version 3): it comes in at the left, draws every place without lifting the pen, winds down row by row and goes out again. For the plan, and for the end. */
import { useMemo } from 'react';
import { drawn } from './pen';

export interface Thing { id: string; pic: string; /** "Projects" */ name: string; /** "14" */ small?: string }
interface Way { d: string; more: string[]; spots: { x: number; y: number }[]; /** So long is all of it, and up to a bit behind each picture. */ all: number; ends: number[] }
/** `W` units wide, two or three things in a row, and the line comes back on the other side. */
export function wayOf(l: Thing[], o: { W: number; high: number; size: number; /** So far it goes past both sides, to the edge of a wider glass. */ out?: number }): Way {
  const out = o.out ?? 60, n = l.length, per = n < 4 ? 1 : 2, rows = Math.ceil(n / per), row = o.high / rows, q = Math.min(70, row * 0.24), L = 34, R = o.W - 34, more: string[] = [], spots: Way['spots'] = []; let d = '', i = 0; const f = (x: number) => x.toFixed(1);
  let len = 0, ax = 0, ay = 0; const ends: number[] = [], to = (x: number, y: number) => { len += Math.hypot(x - ax, y - ay); ax = x; ay = y; d += `L${f(x)} ${f(y)}`; }, bend = (cx: number, cy: number, x: number, y: number) => { len += q * 1.6232 /* a round corner of 90 degrees */; ax = x; ay = y; d += `Q${f(cx)} ${f(cy)} ${f(x)} ${f(y)}`; };
  for (let r = 0; r < rows; r++) {
    const y = r * row + o.size + (row - o.size) * 0.22, right = r % 2 === 0, mine = l.slice(i, i + per), xs = mine.map((_, j) => (mine.length === 1 ? (per === 1 ? o.W * (rows === 1 ? 0.5 : right ? 0.36 : 0.64) : 0.5 * o.W) : o.W * (0.27 + 0.46 * j))); if (!right) xs.reverse(); if (!d) { d = `M${f(-out)} ${f(y)}`; ax = -out; ay = y; }
    mine.forEach((t, j) => { const p = drawn(t.pic), x = xs[j], s = Math.min(o.size, (o.W * 0.36) / p.wide), at = ([a, b]: [number, number]): [number, number] => [x + a * s, y + b * s]; p.line.forEach((z) => to(...at(z))); more.push(p.more.map((m) => `M${m.map((z) => at(z).map(f).join(' ')).join('L')}`).join('')); spots.push({ x, y }); ends.push(len + s * 0.6); });
    if (r < rows - 1) { const E = right ? R : L, z = right ? -1 : 1, y2 = y + row; to(E + z * q, y); bend(E, y, E, y + q); to(E, y2 - q); bend(E, y2, E + z * q, y2); } else to(right ? o.W + out : -out, y); i += per;
  }
  return { d, more, spots, all: len, ends };
}
/** `shown`: so many of them stand there; the line goes on by itself when there's one more. */
export function OneLine({ things, shown, high, size = 190, W = 1080 }: { things: Thing[]; shown: number; high: number; size?: number; W?: number }) {
  const key = things.map((t) => t.id + t.pic).join(), out = 60 + (globalThis.document ? (parseFloat(document.documentElement.style.getPropertyValue('--fr-x')) || 0) / (parseFloat(document.documentElement.style.getPropertyValue('--fr-k')) || 1) : 0), way = useMemo(() => wayOf(things, { W, high, size, out }), [key, W, high, size, out]), { all, ends } = way; // eslint-disable-line react-hooks/exhaustive-deps
  const upto = shown >= things.length ? all : shown <= 0 ? 0 : ends[shown - 1] ?? all;
  return <div className="v3-one" style={{ height: high, width: W }}>
    <svg viewBox={`0 0 ${W} ${high}`} width={W} height={high} aria-hidden><defs><linearGradient id="v3-ink" gradientUnits="userSpaceOnUse" x1="0" x2={W} y1="0" y2={high * 0.4}><stop offset="0" stopColor="#8b3df0" /><stop offset=".4" stopColor="#5f59f5" /><stop offset="1" stopColor="#2fb4e8" /></linearGradient></defs>
      <path className="v3-pale" d={way.d} /><path className="v3-pen" pathLength={all} d={way.d} style={{ strokeDasharray: `${all} ${all + 9}`, strokeDashoffset: all - upto }} />
      {way.more.map((m, i) => m && <path key={things[i]?.id ?? i} className="v3-marks" data-on={i < shown || undefined} d={m} />)}</svg>
    {things.map((t, i) => { const z = way.spots[i]; return z && <p key={t.id} className="v3-thing" data-on={i < shown || undefined} style={{ left: z.x, top: z.y + 18 }}><b>{t.name}</b>{t.small && <em>{t.small}</em>}</p>; })}
  </div>;
}

/** One small picture out of the same stroke, for a place on his line. It's drawn when it comes. */
export function Tiny({ pic, size }: { pic: string; size: number }) {
  const { line, more, wide } = drawn(pic), w = Math.max(1, wide) * size, at = ([x, y]: [number, number]) => `${(w / 2 + x * size).toFixed(1)} ${(size + y * size).toFixed(1)}`;
  return <svg className="v3-tiny" width={w} height={size} viewBox={`0 0 ${w} ${size}`} aria-hidden><path pathLength={1} d={`M${line.map(at).join('L')}`} />{more.map((m, i) => <path key={i} pathLength={1} style={{ animationDelay: `${0.55 + i * 0.12}s` }} d={`M${m.map(at).join('L')}`} />)}</svg>;
}
