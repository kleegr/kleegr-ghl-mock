/** The empty middle, and the pieces that come onto it. Stands in the shell instead of the menu and the page. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { findPlace } from '@/components/shell/nav';
import { useMenu } from '@/components/shell/useMenu';
import { Ask, Invite, places, Shelf } from './look';
import { pieceAt, pieces } from './list';
import { canvas, nav, useCanvas } from './state';
import { Win } from './Win';
import type { Stands } from './types';
import './canvas.css';

/** Who hears his finger on one of the picks (the AI). Until somebody listens, nothing happens. */
export const picked = { on: (_: string) => undefined as void };

export function Canvas() {
  const { stands, line, picks, invite, whole } = useCanvas(), box = useRef<HTMLDivElement>(null), [at, setAt] = useState<{ W: number; H: number } | null>(null), here = useLocation(), go = useNavigate(), { all, settings } = useMenu();
  const path = here.pathname + here.search; nav.go = go; nav.path = () => here.pathname;
  useLayoutEffect(() => { const e = box.current; if (!e) return; const see = () => setAt({ W: e.offsetWidth, H: e.offsetHeight }), o = new ResizeObserver(see); o.observe(e); see(); return () => o.disconnect(); }, []);
  const begun = useRef(false); useEffect(() => { if (!begun.current) { begun.current = true; return; } canvas.went(path); }, [path]);
  const big = stands.filter((s) => s.where !== 'small').sort((a, b) => Number(a.where === 'big') - Number(b.where === 'big')), empty = !stands.length, shelf = stands.length > 1;
  const boxes = at ? places(at.W, at.H, big.length, shelf) : [], label = (s: Stands) => { const g = s.path ? findPlace(s.path.split('?')[0], null, [...all, settings]) : null; return { id: s.id, label: g?.page?.label ?? g?.group.label ?? s.name, Icon: g?.page?.icon ?? g?.group.icon ?? LayoutGrid, on: s.where === 'big' }; };
  const tiles = shelf ? stands.map(label).filter((x, i, l) => l.findIndex((y) => y.label === x.label) === i) : [];
  return (
    <div ref={box} className="cv" data-whole={whole || undefined}>
      {at && [...big].sort((a, b) => a.id - b.id).map((s) => <Win key={s.id} s={s} piece={pieces().get(s.name) ?? pieceAt(s.path ?? '/')} box={boxes[big.indexOf(s)]} W={at.W} H={at.H} />)}
      {shelf && !whole && <Shelf list={tiles} go={(id) => void canvas.focus(id)} />}
      {invite && !whole && <Invite />}
      {(empty || picks.length > 0) && !whole && <Ask line={line} picks={picks} empty={empty} go={(say) => picked.on(say)} />}
    </div>);
}
