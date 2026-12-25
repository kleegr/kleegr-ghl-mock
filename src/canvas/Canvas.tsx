/** The empty middle, and the pieces that come onto it. Stands in the shell instead of the menu and the page. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Ask, down, FOOT, Invite, MUTE, places, PLAY } from './look';
import { pieceAt, pieces } from './list';
import { canvas, nav, useCanvas } from './state';
import { Whole } from './Whole';
import { Win } from './Win';
import './canvas.css';

/** Who hears his finger on one of the picks (the AI). Until somebody listens, nothing happens. */
export const picked = { on: (_: string) => undefined as void };

/** In his own Kleegr at the end: what he can pick stands where it always stood, right below it. */
export function Foot() {
  const { on, mine, picks, asks } = useCanvas(); if (on || !mine || !picks.length) return null;
  return <div className="cv-foot"><Ask line="" picks={picks} asks={asks || PLAY} empty={false} go={(say) => picked.on(say)} /></div>;
}

export function Canvas() {
  const { stands, line, picks, asks, voice, invite, whole } = useCanvas(), box = useRef<HTMLDivElement>(null), [at, setAt] = useState<{ W: number; H: number } | null>(null), here = useLocation(), go = useNavigate();
  const path = here.pathname + here.search; nav.go = go; nav.path = () => here.pathname;
  useLayoutEffect(() => { const e = box.current; if (!e) return; const see = () => setAt({ W: e.offsetWidth, H: e.offsetHeight }), o = new ResizeObserver(see); o.observe(e); see(); return () => o.disconnect(); }, []);
  const begun = useRef(false); useEffect(() => { if (!begun.current) { begun.current = true; return; } canvas.went(path); }, [path]);
  const pile = stands.filter((s) => s.where !== 'small').sort((a, b) => a.turn - b.turn), empty = !stands.length, boxes = at ? places(at.W, at.H, pile.length, voice ? FOOT : FOOT + MUTE) : [];
  const foot = voice ? FOOT : FOOT + MUTE, front = pile[pile.length - 1]?.id, hangs = useRef<{ id?: number; y: number }>({ y: 0 });
  /** A new piece: the pile goes to the middle. The same one grows: it stays where it is, as long as it fits. */
  const low = (id: number, y: number) => { const e = box.current; if (!e || !at || id !== front) return; const h = hangs.current, to = h.id === id ? Math.max(0, Math.min(h.y, at.H - foot - y)) : down(at.H, y, foot); if (h.id === undefined) e.style.setProperty('--cv-slow', '0s'); else e.style.removeProperty('--cv-slow'); hangs.current = { id, y: to }; e.style.setProperty('--cv-low', `${Math.round(y)}px`); e.style.setProperty('--cv-down', `${to}px`); };
  if (empty) hangs.current = { y: 0 };
  return (
    <div ref={box} className="cv" data-whole={whole || undefined}>
      {at && [...pile].sort((a, b) => a.id - b.id).map((s) => <Win key={s.id} s={s} piece={pieces().get(s.name) ?? pieceAt(s.path ?? '/')} box={boxes[pile.indexOf(s)]} deep={pile.length - 1 - pile.indexOf(s)} low={(y) => low(s.id, y)} />)}
      {whole === 'comes' && <Whole done={(mine) => { useCanvas.setState({ mine }); canvas.off(); }} />}
      {invite && !whole && <Invite />}
      {(empty || picks.length > 0) && !whole && <Ask line={line} picks={picks} asks={asks} empty={empty} go={(say) => picked.on(say)} />}
    </div>);
}
