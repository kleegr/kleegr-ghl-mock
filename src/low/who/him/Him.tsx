/**
 * The character in his place under Kleegr (../body.ts gives him the room). Who he is stands in figure/, what he does in life.ts. Which one: the man, or the living light with `him=light` in the address
 * (or window.kleegrHim = 'light' before it starts); `klFigure.look('light')` changes him while it runs. Everything he needs is in the build, nothing comes from outside.
 * A browser that can't draw him shows his picture, and it breathes: the place is never empty.
 */
import { useEffect, useRef, useState } from 'react';
import { begin } from '../../shared';
import type { Room } from '../body';
import type { Figure } from './figure';
import { Life } from './life';
import man from './man.webp';
import light from './light.webp';
import './him.css';

export type Look = 'man' | 'light';
const asked = (): Look => { const w = globalThis as { kleegrHim?: string }, m = typeof location === 'undefined' ? null : /[?#&]him=(man|light)\b/.exec(`${location.search ?? ''}${location.hash ?? ''}`); return (w.kleegrHim ?? m?.[1]) === 'light' ? 'light' : 'man'; };
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** What the picture shows: how high he is in it, and where his feet stand. */
const STILL = { man: { src: man, tall: 0.79, feet: 0.937, w: 2.36, h: 2.7, body: 2.13 }, light: { src: light, tall: 0.74, feet: 0.924, w: 2.62, h: 2.24, body: 1.66 } };

export function Him(r: Room) {
  const host = useRef<HTMLDivElement>(null), hit = useRef<HTMLButtonElement>(null), life = useRef<Life | null>(null), room = useRef(r), [look, setLook] = useState<Look>(asked), [bare, setBare] = useState(false); room.current = r;
  useEffect(() => {
    let gone = false, fig: Figure | null = null; const box = host.current!; setBare(false);
    void (async () => {
      const [{ Figure }, data] = await Promise.all([import('./figure'), look === 'light' ? import('./light') : import('./man')]); if (gone) return;
      fig = await Figure.make(box, look, data.default); if (gone) { fig.end(); return; }
      fig.moved = (x, floor, u) => { const b = hit.current; if (b) b.style.transform = `translate(${(x - 0.42 * u).toFixed(0)}px,${(floor - 2.02 * u).toFixed(0)}px) scale(${(u / 100).toFixed(3)})`; };
      const l = (life.current = new Life(fig, box, calm())); l.fits(room.current); l.start(); Object.assign(window, { klFigure: { figure: fig, life: l, look: setLook, picture: (c: CanvasImageSource | null) => fig!.picture(c) } });
    })().catch((e) => { console.warn('him', e); if (!gone) setBare(true); });
    return () => { gone = true; life.current?.end(); life.current = null; };
  }, [look]);
  useEffect(() => { life.current?.fits(r); });
  const s = STILL[look], u = Math.min(r.tall / s.body, (2 * r.home) / (look === 'man' ? 1.08 : 1.86));
  return (
    <div ref={host} className="him" data-look={look}>
      {bare && <img className="him-still" src={s.src} alt="" style={{ width: s.w * u, height: s.h * u, left: r.home - (s.w * u) / 2, top: r.floor - s.h * u * s.feet }} />}
      <button ref={hit} type="button" className="him-hit" data-tour="who.him" aria-label="Talk to him" onClick={() => (life.current ? life.current.pressed() : begin())} />
    </div>);
}
