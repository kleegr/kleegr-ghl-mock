/**
 * THE GLASS ANSWERS (Chaim, Dec 27, 1:44 PM: people stop and film it). Light around the screen as loud as he is, and calm and full as long as Kleegr works for him; when he's through, or sent what he wrote, one wave goes from his words up over
 * Kleegr. Which light: light/around.ts. Only opacity and transform move, so it's quick on the big glass and on Android too.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { choose, chooses, LIGHTS, useAround } from '@/light/around';
import { byPress } from '@/frame/steady';
import { Stage } from '../Stage';
import type { Page as P } from '../page';
import type { Foot } from './room';
import './glow.css';

type Css = React.CSSProperties;
const V = '109 61 245', B = '47 143 245', P_ = '176 61 245', C = '47 208 232';
/** Long soft lights that sway along the sides. */
const WAVES: [side: 'left' | 'right', off: number, y: number, w: number, h: number, c: string, t: number, d: number][] = [['left', -125, 380, 250, 760, V, 5.6, 0], ['left', -105, 860, 210, 640, P_, 7.4, -3.1], ['left', -120, 1290, 240, 700, B, 6.4, -5], ['right', -105, 420, 210, 680, C, 6.8, -2.2], ['right', -125, 830, 250, 760, B, 5.8, -4.4], ['right', -115, 1310, 230, 660, V, 7.8, -1.3]];
/** Little points in the colors of the face, twenty on each side, the same ones every time. */
const SPARKS = (() => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, of = <T,>(l: T[]) => l[Math.floor(r() * l.length)]; return (['left', 'right'] as const).flatMap((side) => Array.from({ length: 20 }, (_, i) => ({ side, off: of([0, 4, 8, 12, 18, 24, 30]), y: 0.2 + (i + r() * 0.8) * 0.0365, s: of([16, 20, 24, 30, 30, 36, 44]), c: of(['170 120 255', '96 110 255', '47 190 232', '124 77 255', '150 90 255']), x: Math.round(r() * 12 - 6), t: +(6.2 + r() * 3.2).toFixed(1), d: -(r() * 9).toFixed(1) }))); })();

export function Glow({ p, sent, works, foot, H }: { p: P; /** Goes up with everything he wrote. */ sent: number; /** Kleegr builds, or shows him his own. */ works: boolean; foot: Foot; H: number }) {
  const { n, again } = useAround(), box = useRef<HTMLDivElement>(null), page = useRef<HTMLDivElement>(null), face = useRef<HTMLElement>(null), [wave, go] = useState(0), was = useRef(p.voice), on = works || again, k = p.room.kleegr;
  useEffect(() => { if (sent) go((x) => x + 1); }, [sent]); useEffect(() => { if (p.voice === 'thinks' && was.current !== 'thinks') go((x) => x + 1); was.current = p.voice; }, [p.voice]);
  useEffect(() => {
    let f = 0, s = 0, put = -1; const step = (t: number) => {
      f = requestAnimationFrame(step); const hears = p.voice === 'hears' || p.voice === 'listens' ? 0.3 + 0.7 * Math.min(1, p.hears() * 1.5) : p.voice === 'thinks' ? 0.6 : p.is === 'talks' ? 0.25 + 0.4 * p.loud() : 0, v = Math.max(on ? 0.9 : 0, hears); s += (v - s) * (v > s ? (on ? 0.05 : 0.25) : 0.05); if (Math.abs(s - put) < 0.006 && !(s < 0.01 && put >= 0.01)) return; put = s;
      for (const [e, most] of [[box.current, 1], [page.current, 0.72], [face.current, 0.5]] as const) if (e) { e.style.opacity = (s * most).toFixed(3); e.toggleAttribute('data-off', s < 0.01); } void t;
    }; f = requestAnimationFrame(step); return () => cancelAnimationFrame(f);
  }, [p.voice, p.is, on, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const y = H / 1920, sides = useMemo(() => (n === 3 ? WAVES.map(([side, off, at, w, h, c, t, d], i) => <b key={i} style={{ [side]: off, '--y': `${at * y}px`, '--w': `${w}px`, '--h': `${h * y}px`, '--c': c, '--t': `${t}s`, '--d': `${d}s` } as Css} />) : n === 4 ? SPARKS.map((x, i) => <u key={i} style={{ [x.side]: x.off, '--y': `${x.y * H}px`, '--s': `${x.s}px`, '--c': x.c, '--x': `${x.x}px`, '--t': `${x.t}s`, '--d': `${x.d}s` } as Css} />) : n === 5 ? <s /> : null), [n, H, y]);
  return <>{wave > 0 && <i key={wave} className="q-wave" aria-hidden />}{n === 2 ? <>
    <Stage back style={{ zIndex: -1 }}><div ref={page} className="l-page" data-off="" aria-hidden style={{ left: k.x - 26, top: k.y - 26, width: k.w + 52, height: k.h + 52 }} /></Stage>
    <i ref={face} className="l-face" data-off="" aria-hidden style={{ left: foot.face.x - foot.face.r - 14 - (p.room.wide ? p.room.x : 0), top: foot.face.y - foot.face.r - 14, width: 2 * foot.face.r + 28, height: 2 * foot.face.r + 28 }} /></>
    : <div ref={box} className="q-glow" data-light={n} data-off="" aria-hidden><i /><i /><i /><i />{sides}</div>}</>;
}
/** Until he picked one: "1 2 3 4 5" at the very edge, only on our test pages. */
export function Lights({ works }: { works: boolean }) { const n = useAround((s) => s.n); return chooses() ? <div className="l-pick" role="group" aria-label="The light around the screen"><span>Light</span>{LIGHTS.map((w, i) => <button key={w} type="button" data-tour="light.pick" aria-label={w} title={w} aria-pressed={n === i + 1} {...byPress(() => choose(i + 1, works))}>{i + 1}</button>)}</div> : null; }
