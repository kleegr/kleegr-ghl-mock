/**
 * Changing a page by hand. The page stands still while this is open: a press on anything
 * chooses it, and then it can go out, get another name or move. Beside it: what is on the
 * page, what is out, and a place to make something new.
 */
import { forwardRef, useEffect, useLayoutEffect, useReducer, useRef, useState, type RefObject } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Maximize2, Plus, RotateCcw, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { useGo } from '@/components/shell/useGo';
import { useShell } from '@/components/shell/useShell';
import { cx } from '@/utils';
import { infoOf, madeInfo } from './find';
import { New } from './New';
import { keyOf, partById, placeOf, type PartInfo } from './registry';
import { onScreen, unitsAt, type Unit } from './seen';

/** What the store knows this piece as. */
function known(u: Unit, screen: string): { info: PartInfo; seen?: Parameters<typeof infoOf>[0] } {
  if (u.part) { const p = partById(u.part); if (p) return { info: p }; const m = useStore.getState().made.find((x) => u.part!.endsWith(x.id)); if (m) return { info: madeInfo(m) }; }
  const seen = { screen, words: u.words, kind: u.kind, within: u.within }; return { info: infoOf(seen), seen };
}

export function Changer() {
  const { pathname } = useLocation(), setChanging = useShell((s) => s.setChanging), { parts, takeOut, putBack, renamePart, orderParts } = useStore(), go = useGo();
  const [chain, setChain] = useState<Unit[]>([]), [level, setLevel] = useState(0), [over, setOver] = useState<Unit | null>(null), [making, setMaking] = useState(false), [, again] = useReducer((n: number) => n + 1, 0), cover = useRef<HTMLDivElement>(null);
  const unit = chain[level], now = unit && known(unit, pathname), here = onScreenNow(), out = parts.filter((p) => p.out);
  useEffect(() => { setChain([]); setOver(null); const t = setTimeout(again, 120); return () => clearTimeout(t); }, [pathname, parts]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (chain.length) setChain([]); else setChanging(false); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [chain, setChanging]);

  const under = (x: number, y: number) => { const c = cover.current!; c.style.pointerEvents = 'none'; const e = document.elementFromPoint(x, y); c.style.pointerEvents = ''; return e ? unitsAt(e) : []; };
  const move = (by: number) => { if (!now) return; const place = placeOf(now.info.id), l = [...document.querySelectorAll<HTMLElement>(`[data-part^="${place}/"]`)].map((e) => keyOf(e.dataset.part!)), i = l.indexOf(keyOf(now.info.id)); if (i < 0 || !l[i + by]) return; [l[i], l[i + by]] = [l[i + by], l[i]]; orderParts(place, l); };
  const canMove = !!unit?.part && document.querySelectorAll(`[data-part^="${placeOf(unit.part)}/"]`).length > 1;

  return (
    <>
      <Cover ref={cover} onMove={(x, y) => setOver(under(x, y)[0] ?? null)} onLeave={() => setOver(null)} onPress={(x, y) => { const l = under(x, y); setChain(l); setLevel(0); setMaking(false); }} />
      {over && over !== unit && <Frame unit={over} soft />}
      {unit && <Frame unit={unit} />}
      <aside data-changer aria-label="Change this page" className="z-40 flex h-full w-[320px] shrink-0 flex-col border-l border-line bg-surface">
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-line pl-4 pr-2"><h2 className="text-[15px] font-semibold text-ink">Change this page</h2><button onClick={() => setChanging(false)} aria-label="Close" className="grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><X size={16} /></button></header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {now && unit ? (
            <section className="border-b border-line bg-brand-soft/50 p-4">
              <p className="mb-1 text-xs font-medium capitalize text-ink-gray">{now.info.kind}</p>
              <input key={now.info.id} aria-label="Its name" defaultValue={parts.find((p) => p.id === now.info.id)?.name ?? now.info.name} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} onBlur={(e) => { if (e.target.value.trim() && e.target.value !== (parts.find((p) => p.id === now.info.id)?.name ?? now.info.name)) renamePart(now.info, e.target.value, now.seen); }} className="field h-9" />
              <div className="mt-3 flex flex-wrap gap-2">
                {!now.info.fixed && <Button size="sm" onClick={() => takeOut(now.info, now.seen)}><EyeOff size={14} />Take it out</Button>}
                {chain[level + 1] && <Button size="sm" variant="secondary" onClick={() => setLevel(level + 1)}><Maximize2 size={13} />Everything around</Button>}
                {canMove && <><Button size="sm" variant="secondary" aria-label="Move it forward" onClick={() => move(-1)}><ArrowLeft size={14} /></Button><Button size="sm" variant="secondary" aria-label="Move it back" onClick={() => move(1)}><ArrowRight size={14} /></Button></>}
              </div>
            </section>
          ) : <p className="border-b border-line px-4 py-3 text-sm text-ink-muted">Press on anything on the page: a button, a column, a card. Then it can go out or get another name.</p>}

          <section className="border-b border-line p-4">
            {making ? <New onDone={(path) => { setMaking(false); if (path) go(path); }} /> : <Button variant="secondary" className="w-full" onClick={() => { setMaking(true); setChain([]); }}><Plus size={16} />Something new</Button>}
          </section>
          {out.length > 0 && (
            <section className="border-b border-line p-4">
              <div className="mb-2 flex items-center justify-between"><h3 className="text-13 font-semibold text-ink">Taken out</h3><button onClick={() => putBack()} className="flex items-center gap-1 text-13 font-medium text-brand-link hover:underline"><RotateCcw size={13} />Everything back</button></div>
              <ul className="space-y-0.5">{out.map((p) => <li key={p.id}><button onClick={() => putBack(p.id)} title="Bring it back" className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm text-ink-gray hover:bg-surface-sunken"><EyeOff size={15} className="shrink-0" /><span className="min-w-0 flex-1 truncate">{p.usual}</span><span className="shrink-0 text-xs text-ink-subtle">{p.where.replace(/^in the /, '')}</span></button></li>)}</ul>
            </section>
          )}
          <section className="p-4">
            <h3 className="mb-2 text-13 font-semibold text-ink">On this page</h3>
            <ul className="space-y-0.5">{here.map((u) => { const k = known(u, pathname); return <li key={`${u.part ?? u.kind}${u.words}`} onMouseEnter={() => setOver(u)} onMouseLeave={() => setOver(null)}><button onClick={() => takeOut(k.info, k.seen)} title="Take it out" className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm text-ink-strong hover:bg-surface-sunken"><Eye size={15} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1 truncate">{k.info.name}</span><span className="shrink-0 text-xs text-ink-subtle">{k.info.kind}</span></button></li>; })}</ul>
          </section>
        </div>
        <footer className="flex shrink-0 justify-end border-t border-line p-3"><Button onClick={() => setChanging(false)}>Done</Button></footer>
      </aside>
    </>
  );
}
const onScreenNow = () => (typeof document === 'undefined' ? [] : onScreen(document.querySelector('main') ?? document));

/** Lies over the page, so that a press chooses and doesn't do. */
const Cover = forwardRef<HTMLDivElement, { onMove: (x: number, y: number) => void; onLeave: () => void; onPress: (x: number, y: number) => void }>(function Cover({ onMove, onLeave, onPress }, given) {
  const ref = given as RefObject<HTMLDivElement>;
  const [r, setR] = useState<DOMRect | null>(null);
  useLayoutEffect(() => { const m = document.querySelector('main'); if (!m) return; const see = () => setR(m.getBoundingClientRect()); see(); const o = new ResizeObserver(see); o.observe(m); window.addEventListener('resize', see); return () => { o.disconnect(); window.removeEventListener('resize', see); }; }, []);
  return r && <div ref={ref} data-changer onMouseMove={(e) => onMove(e.clientX, e.clientY)} onMouseLeave={onLeave} onWheel={(e) => { const c = ref.current!; c.style.pointerEvents = 'none'; let x = document.elementFromPoint(e.clientX, e.clientY); c.style.pointerEvents = ''; while (x && x.scrollHeight <= x.clientHeight + 1) x = x.parentElement; x?.scrollBy({ top: e.deltaY }); }} onClick={(e) => onPress(e.clientX, e.clientY)} className="fixed z-[45] cursor-pointer" style={{ left: r.left, top: r.top, width: r.width, height: r.height }} />;
});
/** The blue line around a piece. Follows it when the page slides. */
function Frame({ unit, soft }: { unit: Unit; soft?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { let f = 0; const step = () => { const l = unit.els.filter((e) => e.isConnected).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0), b = box.current; if (b) { if (l.length) { const x = Math.min(...l.map((r) => r.left)), y = Math.min(...l.map((r) => r.top)), x2 = Math.max(...l.map((r) => r.right)), y2 = Math.max(...l.map((r) => r.bottom)); b.style.cssText = `left:${x - 3}px;top:${y - 3}px;width:${x2 - x + 6}px;height:${y2 - y + 6}px`; } else b.style.cssText = 'display:none'; } f = requestAnimationFrame(step); }; step(); return () => cancelAnimationFrame(f); }, [unit]);
  return <div ref={box} data-changer className={cx('pointer-events-none fixed z-[46] rounded-md border-2', soft ? 'border-brand-line bg-brand/5' : 'border-brand bg-brand/10')} />;
}

