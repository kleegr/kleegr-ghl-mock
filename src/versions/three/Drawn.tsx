/** The whole business in ONE stroke (version 3): it comes in at the left, draws every place without lifting the pen, winds down row by row and goes out again. For the plan, and for the end. */
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { drawn } from './pen';

export interface Thing { id: string; pic: string; /** "Projects" */ name: string; /** "14" */ small?: string }
interface Way { d: string; more: string[]; spots: { x: number; y: number }[]; H: number }
/** `W` units wide, two or three things in a row, and the line comes back on the other side. */
export function wayOf(l: Thing[], o: { W: number; high: number; size: number }): Way {
  const n = l.length, per = n < 4 ? 1 : 2, rows = Math.ceil(n / per), row = o.high / rows, q = Math.min(70, row * 0.24), L = 34, R = o.W - 34, more: string[] = [], spots: Way['spots'] = []; let d = '', i = 0; const f = (x: number) => x.toFixed(1);
  for (let r = 0; r < rows; r++) {
    const y = r * row + o.size + (row - o.size) * 0.22, right = r % 2 === 0, mine = l.slice(i, i + per), xs = mine.map((_, j) => (mine.length === 1 ? (per === 1 ? o.W * (rows === 1 ? 0.5 : right ? 0.36 : 0.64) : 0.5 * o.W) : o.W * (0.27 + 0.46 * j))); if (!right) xs.reverse(); if (!d) d = `M-60 ${f(y)}`;
    mine.forEach((t, j) => { const p = drawn(t.pic), x = xs[j], s = o.size, put = ([a, b]: [number, number]) => `${f(x + a * s)} ${f(y + b * s)}`; d += `L${p.line.map(put).join('L')}`; more.push(p.more.map((m) => `M${m.map(put).join('L')}`).join('')); spots.push({ x, y }); });
    if (r < rows - 1) { const E = right ? R : L, z = right ? -1 : 1, y2 = y + row; d += `L${f(E + z * q)} ${f(y)}Q${f(E)} ${f(y)} ${f(E)} ${f(y + q)}L${f(E)} ${f(y2 - q)}Q${f(E)} ${f(y2)} ${f(E + z * q)} ${f(y2)}`; } else d += `L${right ? o.W + 60 : -60} ${f(y)}`; i += per;
  }
  return { d, more, spots, H: o.high };
}
/** `shown`: so many of them stand there; the line goes on by itself when there's one more. */
export function OneLine({ things, shown, high, size = 190, W = 1080 }: { things: Thing[]; shown: number; high: number; size?: number; W?: number }) {
  const key = things.map((t) => t.id + t.pic).join(), way = useMemo(() => wayOf(things, { W, high, size }), [key, W, high, size]), path = useRef<SVGPathElement>(null), [all, setAll] = useState(0), [ends, setEnds] = useState<number[]>([]); // eslint-disable-line react-hooks/exhaustive-deps
  // how long it is up to each of them: measured once, on the path itself
  useLayoutEffect(() => { const e = path.current, T = e?.getTotalLength?.() ?? 0; if (!e || !T) return; const step = Math.max(6, T / 700), at = way.spots.map(() => T); let i = 0, was = 1e9; for (let s = 0; s <= T && i < way.spots.length; s += step) { const p = e.getPointAtLength(s), z = way.spots[i], far = Math.abs(p.y - z.y) + Math.abs(p.x - z.x); if (was < 1e8 && far > was + 1 && was < 20 && s > (i ? at[i - 1] : 0) + size * 1.6) { at[i] = s + 40; i++; was = 1e9; } else was = far < 24 ? Math.min(was, far) : was; } setAll(T); setEnds(at); }, [way, size]);
  const upto = !all ? 0 : shown >= things.length ? all : shown <= 0 ? 0 : ends[shown - 1] ?? all;
  return <div className="v3-one" style={{ height: high, width: W }}>
    <svg viewBox={`0 0 ${W} ${high}`} width={W} height={high} aria-hidden><defs><linearGradient id="v3-ink" gradientUnits="userSpaceOnUse" x1="0" x2={W} y1="0" y2={high * 0.4}><stop offset="0" stopColor="#8b3df0" /><stop offset=".4" stopColor="#5f59f5" /><stop offset="1" stopColor="#2fb4e8" /></linearGradient></defs>
      <path className="v3-pale" d={way.d} /><path ref={path} className="v3-pen" d={way.d} style={all ? { strokeDasharray: `${all} ${all}`, strokeDashoffset: all - upto } : { opacity: 0 }} />
      {way.more.map((m, i) => m && <path key={things[i]?.id ?? i} className="v3-marks" data-on={i < shown || undefined} d={m} />)}</svg>
    {things.map((t, i) => { const z = way.spots[i]; return z && <p key={t.id} className="v3-thing" data-on={i < shown || undefined} style={{ left: z.x, top: z.y + 18 }}><b>{t.name}</b>{t.small && <em>{t.small}</em>}</p>; })}
  </div>;
}
