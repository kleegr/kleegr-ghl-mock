import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus, Scan } from 'lucide-react';
import type { ID, Spot } from '@/types';
import { UNITS_PER_MILE } from '@/store/fieldMath';
import { cx } from '@/utils';
import { scale } from '../bits';
import { BIG, BROOKS, FROM, GREEN, PLACES, ROADS, STREETS, TO, WATER } from './ground';

export interface Pin { id: ID; spot: Spot; color: string; label?: string; name: string; on?: boolean; done?: boolean }
export interface Way { id: string; color: string; spots: Spot[]; /** The way it was before. */ old?: boolean }
export interface Home { spot: Spot; color: string; name: string }
export interface Ring { id: ID; spot: Spot; miles: number; name: string; on?: boolean }
interface View { x: number; y: number; /** map units for one point of the page */ u: number }

const Ground = memo(function Ground() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <rect x={FROM} y={FROM} width={TO - FROM} height={TO - FROM} fill="#f3f5f7" />
      {GREEN.map((d, i) => <path key={i} d={d} fill="#d4ede0" />)}
      <path d={STREETS} stroke="#fff" strokeWidth={5} /><path d={STREETS} stroke="#dfe4eb" strokeWidth={1.6} />
      {BROOKS.map((d, i) => <path key={i} d={d} stroke="#a8d9ec" strokeWidth={2.2} />)}
      {WATER.map((d, i) => <path key={i} d={d} fill="#a8d9ec" />)}
      {ROADS.map((d, i) => <path key={i} d={d} stroke="#c3ccd9" strokeWidth={7} />)}{ROADS.map((d, i) => <path key={i} d={d} stroke="#fff" strokeWidth={4} />)}
      {BIG.map((d, i) => <path key={i} d={d} stroke="#c3ccd9" strokeWidth={8.5} />)}
    </g>
  );
});

const middle = (l: number[]) => (Math.min(...l) + Math.max(...l)) / 2, wide = (l: number[]) => Math.max(...l) - Math.min(...l);
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

/** Pins, ways and circles on our own map. It fits itself to what stands on it; a finger moves it. */
export function FieldMap({ pins = [], ways = [], homes = [], rings = [], onPin, onRing, air = 110, className, tour }: { pins?: Pin[]; ways?: Way[]; homes?: Home[]; rings?: Ring[]; onPin?: (id: ID) => void; /** a finger can pull the circle: so many miles now */ onRing?: (id: ID, miles: number) => void; /** what stays free around it */ air?: number; className?: string; tour?: string }) {
  const frame = useRef<HTMLDivElement>(null), [size, setSize] = useState({ w: 560, h: 700 }), [moved, setMoved] = useState<View | null>(null);
  useLayoutEffect(() => {
    const el = frame.current; if (!el) return; const look = () => { if (el.offsetWidth && el.offsetHeight) setSize({ w: el.offsetWidth, h: el.offsetHeight }); };
    look(); const watch = new ResizeObserver(look); watch.observe(el); return () => watch.disconnect();
  }, []);

  const key = [...pins, ...homes].map((p) => `${p.spot.x}.${p.spot.y}`).sort().join() + rings.map((r) => `${r.spot.x}.${r.spot.y}.${r.miles}`).join();
  const fit = useMemo((): View => {
    const xs = [...pins, ...homes].map((p) => p.spot.x * 10), ys = [...pins, ...homes].map((p) => p.spot.y * 10);
    rings.forEach((r) => { const m = r.miles * UNITS_PER_MILE * 10; xs.push(r.spot.x * 10 - m, r.spot.x * 10 + m); ys.push(r.spot.y * 10 - m, r.spot.y * 10 + m); });
    if (!xs.length) { xs.push(150, 750); ys.push(200, 740); }
    return { x: middle(xs), y: middle(ys) - (air < 110 && pins.length && !rings.length ? 14 * Math.max(wide(xs) / Math.max(60, size.w - air), wide(ys) / Math.max(60, size.h - air - 20)) : 0), u: clamp(Math.max(wide(xs) / Math.max(60, size.w - air), wide(ys) / Math.max(60, size.h - air - 20)), 0.45, air < 110 ? 6 : 3) };
  }, [key, size]); // eslint-disable-line react-hooks/exhaustive-deps
  const pull = useRef<{ id: ID; k: number; view: View } | null>(null); /* while he pulls the circle the map stands still */ useEffect(() => { if (!pull.current) setMoved(null); }, [key]);
  const v = pull.current?.view ?? moved ?? fit, u = v.u, left = v.x - (size.w * u) / 2, top = v.y - (size.h * u) / 2;
  const go = (n: View) => setMoved({ u: clamp(n.u, 0.25, 3), x: clamp(n.x, -400, 1500), y: clamp(n.y, -500, 1700) });

  const hold = useRef<{ x: number; y: number; from: View; far: boolean } | null>(null);
  const zoom = (by: number) => go({ ...v, u: u * by });
  /** How far from the middle of the circle his finger is, in miles. */
  const reach = (e: React.PointerEvent, r: Ring) => { const b = frame.current!.getBoundingClientRect(), k = scale(); return Math.hypot(left + ((e.clientX - b.left) / k) * u - r.spot.x * 10, top + ((e.clientY - b.top) / k) * u - r.spot.y * 10) / (UNITS_PER_MILE * 10); };

  return (
    <div ref={frame} className={cx('relative min-h-0 min-w-0 select-none overflow-hidden bg-[#f3f5f7]', className)} data-tour={tour}>
      <svg viewBox={`${left} ${top} ${size.w * u} ${size.h * u}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full cursor-grab touch-none active:cursor-grabbing" role="img" aria-label="Map"
        onPointerDown={(e) => { hold.current = { x: e.clientX, y: e.clientY, from: v, far: false }; }}
        onPointerMove={(e) => { const h = hold.current; if (!h) return; const k = scale(), dx = (e.clientX - h.x) / k, dy = (e.clientY - h.y) / k; if (!h.far && Math.hypot(dx, dy) < 5) return; if (!h.far) { h.far = true; e.currentTarget.setPointerCapture(e.pointerId); } go({ u: h.from.u, x: h.from.x - dx * h.from.u, y: h.from.y - dy * h.from.u }); }}
        onPointerUp={() => { hold.current = null; }} onPointerCancel={() => { hold.current = null; }}>
        <Ground />
        {rings.map((r) => <circle key={r.id} cx={r.spot.x * 10} cy={r.spot.y * 10} r={r.miles * UNITS_PER_MILE * 10} fill="#155eef" fillOpacity={r.on === false ? 0.03 : 0.07} stroke="#155eef" strokeOpacity={r.on === false ? 0.35 : 1} strokeWidth={2 * u} strokeDasharray={`${8 * u} ${6 * u}`} />)}
        {u < 2.6 && PLACES.map((p) => <text key={p.name} x={p.x} y={p.y - 14 * u} textAnchor="middle" fontSize={12 * u} fontWeight={500} fill="#667085" stroke="#fff" strokeWidth={3 * u} strokeLinejoin="round" paintOrder="stroke" style={{ pointerEvents: 'none' }}>{p.name}</text>)}
        {ways.map((w) => <Line key={w.id} way={w} u={u} />)}
        {homes.map((h, i) => <g key={i} transform={`translate(${h.spot.x * 10} ${h.spot.y * 10}) scale(${u})`}><title>{h.name}</title><circle r={12} fill="#fff" stroke={h.color} strokeWidth={2.5} /><path d="M-5.500 .500 0-5l5.500 5.500M-3.800-.600V5h7.600V-.600" fill="none" stroke={h.color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" /></g>)}
        {[...pins].sort((a, b) => Number(!!a.on) - Number(!!b.on) || a.spot.y - b.spot.y).map((p) => (
          <g key={p.id} data-pin={p.id} transform={`translate(${p.spot.x * 10} ${p.spot.y * 10}) scale(${u * (p.on ? 1.25 : 1)})`} opacity={p.done && !p.on ? 0.55 : 1} role={onPin ? 'button' : undefined} tabIndex={onPin ? 0 : undefined} aria-label={p.name} className={cx('outline-none', onPin && 'cursor-pointer')}
            onClick={() => { if (!hold.current?.far) onPin?.(p.id); }} onKeyDown={(e) => { if (e.key === 'Enter') onPin?.(p.id); }}>
            <title>{p.name}</title><circle r={22} cy={-18} fill="transparent" /><ellipse cx={0} cy={0} rx={5} ry={2} fill="#101828" opacity={0.25} />
            <path d="M0 0C-4-8-14-14-14-24a14 14 0 1 1 28 0C14-14 4-8 0 0Z" fill={p.color} stroke="#fff" strokeWidth={2} />
            {p.label ? <text y={-19.500} textAnchor="middle" fontSize={13} fontWeight={600} fill="#fff">{p.label}</text> : <circle cy={-24} r={5} fill="#fff" />}
          </g>
        ))}
        {onRing && rings.map((r) => (
          <g key={r.id} data-tour="field.map.pull" transform={`translate(${r.spot.x * 10 + r.miles * UNITS_PER_MILE * 10} ${r.spot.y * 10}) scale(${u})`} className="cursor-ew-resize" role="slider" aria-label={`Radius of ${r.name}`} aria-valuenow={r.miles}
            onPointerDown={(e) => { e.stopPropagation(); pull.current = { id: r.id, k: r.miles - reach(e, r), view: v }; setMoved(v); e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => { const h = pull.current; if (h?.id === r.id) onRing(r.id, reach(e, r) + h.k); }}
            onPointerUp={(e) => { const h = pull.current; if (h?.id === r.id) onRing(r.id, reach(e, r) + h.k); pull.current = null; setMoved(null); }} onPointerCancel={() => { pull.current = null; setMoved(null); }}>
            <circle r={30} fill="transparent" /><circle r={15} fill="#155eef" stroke="#fff" strokeWidth={3} /><path d="M-3.500-4-7.500 0l4 4M3.500-4l4 4-4 4" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </g>))}
      </svg>
      <div className="absolute bottom-3 right-3 flex flex-col overflow-hidden rounded-md border border-line-strong bg-surface shadow-xs">
        {([['Closer', Plus, () => zoom(0.7)], ['Further', Minus, () => zoom(1.4)], ['Show all', Scan, () => setMoved(null)]] as const).map(([label, Icon, on]) => <button key={label} type="button" aria-label={label} title={label} disabled={label === 'Show all' && !moved} onClick={on} className="grid h-9 w-9 place-items-center border-t border-line text-ink-muted first:border-t-0 hover:bg-surface-sunken disabled:text-ink-subtle disabled:hover:bg-transparent"><Icon size={16} /></button>)}
      </div>
    </div>
  );
}

/** One worker's way, with an arrow on each stretch. A new order draws itself. */
function Line({ way, u }: { way: Way; u: number }) {
  const ref = useRef<SVGPathElement>(null), pts = way.spots.map((s) => [s.x * 10, s.y * 10] as const), d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(''), before = useRef(d);
  useEffect(() => {
    if (before.current === d) return; before.current = d; const el = ref.current; if (!el?.animate || way.old || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const n = el.getTotalLength(); el.animate([{ strokeDasharray: `${n}`, strokeDashoffset: n }, { strokeDasharray: `${n}`, strokeDashoffset: 0 }], { duration: 900, easing: 'ease-in-out' });
  }, [d, way.old]);
  if (pts.length < 2) return null;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ pointerEvents: 'none' }} opacity={way.old ? 0.45 : 1}>
      {!way.old && <path d={d} stroke="#fff" strokeWidth={6 * u} strokeOpacity={0.85} />}
      <path ref={ref} d={d} stroke={way.color} strokeWidth={(way.old ? 2 : 3) * u} strokeDasharray={way.old ? `${3 * u} ${7 * u}` : undefined} />
      {!way.old && pts.slice(1).map(([x, y], i) => { const [a, b] = pts[i], far = Math.hypot(x - a, y - b); return far > 46 * u && <path key={i} transform={`translate(${(a + x) / 2} ${(b + y) / 2}) rotate(${(Math.atan2(y - b, x - a) * 180) / Math.PI}) scale(${u})`} d="M7 0-5-6-2 0-5 6Z" fill={way.color} />; })}
    </g>
  );
}
