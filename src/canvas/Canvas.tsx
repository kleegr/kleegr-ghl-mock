/** The empty middle, and the pieces that come onto it. Stands in the shell instead of the menu and the page. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { findPlace } from '@/components/shell/nav';
import { useMenu } from '@/components/shell/useMenu';
import { useForget } from './draw';
import { Ask, BEHIND, Edges, Invite, places } from './look';
import { pieceAt, pieces } from './list';
import { canvas, nav, useCanvas } from './state';
import { System, over } from './Over';
import { sheet, system, useSystem } from './system';
import { Whole } from './Whole';
import { Win } from './Win';
import type { Stands } from './types';
import './canvas.css';
import './motion.css';
import './system.css';
import { useBuilt } from './built';
import './narrow.css';

/** Who hears his finger on one of the picks (the AI). Until somebody listens, nothing happens. */
export const picked = { on: (_: string) => undefined as void };

export function Canvas() {
  const { stands, line, asks, picks, invite, whole, knows, voice } = useCanvas(), box = useRef<HTMLDivElement>(null), [at, setAt] = useState<{ W: number; H: number } | null>(null), here = useLocation(), go = useNavigate(), { all, settings } = useMenu();
  const path = here.pathname + here.search; nav.go = go; nav.path = () => here.pathname;
  useLayoutEffect(() => { const e = box.current; if (!e) return; const see = () => setAt({ W: e.offsetWidth, H: e.offsetHeight }), o = new ResizeObserver(see); o.observe(e); see(); return () => o.disconnect(); }, []);
  const begun = useRef(false); useEffect(() => { if (!begun.current) { begun.current = true; return; } canvas.went(path); }, [path]);
  useForget();
  // the one in front; the one that was there before it stays below it until the new one stands, then only its edge is left
  const front = stands.find((s) => s.where === 'big'), before = useRef<{ now?: number; was?: number }>({}), [, again] = useState(0); if (before.current.now !== front?.id) before.current = { now: front?.id, was: before.current.now };
  useEffect(() => { const t = setTimeout(() => { if (before.current.was !== undefined) { before.current.was = undefined; again((n) => n + 1); } }, 700); return () => clearTimeout(t); }, [front?.id]);
  const label = (s: Stands) => { const g = s.path ? findPlace(s.path.split('?')[0], null, [...all, settings]) : null; return { id: s.id, label: (pieces().get(s.name)?.label ?? (g?.group.id === 'automations' ? g.group.label : g?.page?.label) ?? g?.group.label ?? s.name).split(' & ')[0], Icon: g?.page?.icon ?? g?.group.icon ?? LayoutGrid }; };
  // his Kleegr stands there: only what's drawn by itself lies on top of it (system.ts)
  const sys = useSystem(), top = sys ? sheet(stands) : undefined; useLayoutEffect(() => { system.room(sys); }, [sys]); useEffect(() => () => system.room(false), []);
  const empty = !stands.length && !sys, his = front && label(front).label, edges = stands.filter((x) => x !== front).map(label).filter((x, i, l) => x.label !== his && !l.slice(i + 1).some((y) => y.label === x.label)).slice(-BEHIND);
  // his words stay until the piece can be seen: on a slow screen it takes a second, and that second was white
  const words = useRef(''), [asked, setAsked] = useState<'' | 'there' | 'goes'>(''); if (empty) words.current = asks || line; useEffect(() => { if (empty) setAsked('there'); }, [empty]); useEffect(() => { if (sys) setAsked((x) => (x ? 'goes' : x)); }, [sys]); useEffect(() => { if (asked !== 'goes') return; const t = setTimeout(() => setAsked(''), 320); return () => clearTimeout(t); }, [asked]);
  useBuilt((s) => s.seen > 0); // the line at the foot of his Kleegr takes its room
  const [one] = at ? (sys ? [over()] : places(at.W, at.H, 1, edges.length, voice && stands.length > 1)) : [], shown = stands.filter((x) => (sys ? x === top || (top && x.id === before.current.was && x === sheet([{ ...x, where: 'big' }])) : x === front || x.id === before.current.was));
  return (
    <div ref={box} className="cv" data-whole={whole || undefined}>
      {!whole && !sys && <Edges list={edges} go={(id) => void canvas.focus(id)} />}
      {at && one && shown.sort((a, b) => a.id - b.id).map((s) => <Win key={s.id} s={s} piece={pieces().get(s.name) ?? pieceAt(s.path ?? '/')} box={one} deep={s !== front} seen={() => setAsked((x) => (x ? 'goes' : x))} />)}
      {sys && at && <System s={front} top={top} />}
      {whole === 'comes' && <Whole done={(mine) => { useCanvas.setState({ mine }); canvas.off(); }} />}
      {invite && !whole && <Invite />}
      {(empty || asked) && !whole && <Ask line={words.current} picks={empty ? picks : []} knows={knows || !empty} goes={!empty && asked === 'goes'} go={(say) => picked.on(say)} />}
    </div>);
}
