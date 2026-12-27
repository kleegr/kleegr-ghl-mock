/**
 * Connected, and now one sees it: his Kleegr on one side, the other program on the other, and something of his goes from one to the other when it's pressed (bothSides.ts says what and which way). Everything in here really changes: the bill,
 * the customer, the booking stand on their own pages afterwards. The other side is a plain list, not a picture of the maker's page.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Check, Play, type LucideIcon } from 'lucide-react';
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { addOther, changeOther, others, SCENES, useOther, type Row, type Tools, type Way } from './bothSides';

/** What runs right now. A store and not a state, so that an order (`connect.try`) plays on the same page a finger does. */
export const useBoth = create<{ app: string; way: Way | null; held: string[]; busy: boolean; did: string; fresh: string[] }>(() => ({ app: '', way: null, held: [], busy: false, did: '', fresh: [] }));
const nap = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** One of the things that can happen, played. Gives back what stands where now. */
export async function play(app: string, id?: string): Promise<string> {
  const s = SCENES[app], x = s?.tries.find((t) => t.id === id) ?? s?.tries[0], set = useBoth.setState; if (!x || useBoth.getState().busy) return '';
  set({ app, busy: true, did: '', fresh: [], held: [] });
  const tools: Tools = {
    there: (r: Row) => { addOther(app, r); set((b) => ({ fresh: [...b.fresh, r.id] })); }, change: (rid, r) => changeOther(app, rid, r), hold: (rid) => { set((b) => ({ held: [...b.held, rid] })); return () => set((b) => ({ held: b.held.filter((y) => y !== rid), fresh: [...b.fresh, rid] })); },
    run: async (way) => { await nap(450); set({ way }); await nap(900); set({ way: null }); }, wait: nap,
  };
  try { const did = await x.does(tools); set({ did }); return did; } finally { set({ busy: false, way: null, held: [] }); }
}

function List({ head, sign, rows, none, fresh }: { head: string; sign: ReactNode; rows: Row[]; none: string; fresh: Set<string> }) {
  return (
    <section aria-label={head} className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-line bg-surface">
      <header className="flex h-[52px] shrink-0 items-center gap-2.5 border-b border-line bg-surface-panel px-3.5">{sign}<h3 className="min-w-0 truncate text-[15px] font-semibold text-ink">{head}</h3></header>
      <ul className="min-h-[270px] flex-1">
        {rows.map((r) => <li key={r.id} data-id={r.id} className={cx('flex min-h-[54px] items-center gap-2.5 border-b border-line px-3.5 py-2 transition-colors duration-700 last:border-0', fresh.has(r.id) && 'bg-good-soft')} style={fresh.has(r.id) ? { animation: 'fade-in .45s ease-out both' } : undefined}><span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold leading-5 text-ink">{r.a}</b>{r.b && <span className="block truncate text-13 text-ink-gray">{r.b}</span>}</span>{r.tag && <span className={cx('shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold', r.good ? 'bg-good-soft text-good' : 'bg-surface-behind text-ink-strong', fresh.has(r.id) && r.good && 'bg-surface')}>{r.tag}</span>}</li>)}
        {!rows.length && <li className="grid h-[270px] place-items-center text-[15px] text-ink-gray">{none}</li>}
      </ul>
    </section>
  );
}

export function Both({ app, name, color, I }: { app: string; name: string; color: string; I: LucideIcon }) {
  const s = useStore(), b = useBoth(), more = useOther(), scene = SCENES[app], known = useRef<Set<string>>(), all = scene ? scene.here(s) : [], mine = b.app === app;
  const there = scene ? [...others(app, more), ...scene.there(s)].filter((r) => !(mine && b.held.includes(r.id))) : [];
  // whatever came since the window opened is new, on both sides
  const first = useMemo(() => new Set([...all, ...there].map((r) => r.id)), [app]); known.current ??= first; const fresh = new Set([...all.filter((r) => !first.has(r.id)).slice(0, 5).map((r) => r.id), ...(mine ? b.fresh : [])]), top = (l: Row[]) => [...l.filter((r) => fresh.has(r.id)), ...l.filter((r) => !fresh.has(r.id))].slice(0, 5); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { useBoth.setState((x) => (x.app === app ? x : { app, did: '', fresh: [], way: null, held: [], busy: false })); return () => { if (!useBoth.getState().busy) useBoth.setState({ app: '', did: '', fresh: [] }); }; }, [app]);
  if (!scene) return null; const Arrow = mine && b.way === 'in' ? ArrowLeft : ArrowRight, runs = mine && b.way;
  return (
    <div data-tour="integrations.both" className="mt-4">
      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:gap-0">
        <List head={scene.ours} rows={top(all)} none="Nothing yet" fresh={fresh} sign={<span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-ink text-13 font-bold text-white">{s.account.name.trim()[0]?.toUpperCase() ?? 'K'}</span>} />
        <div aria-hidden className="grid shrink-0 place-items-center py-1 sm:w-14 sm:py-0"><span className={cx('grid h-10 w-10 rotate-90 place-items-center rounded-full border-2 transition-all duration-300 sm:rotate-0', runs ? 'scale-110 border-brand bg-brand text-white' : 'border-line bg-surface text-ink-subtle')}>{scene.way === 'in' && !runs ? <ArrowLeft size={20} /> : <Arrow size={20} />}</span></div>
        <List head={scene.theirs} rows={top(there)} none={scene.none ?? 'Nothing yet'} fresh={fresh} sign={<span className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-white" style={{ background: color }}><I size={16} strokeWidth={2} /></span>} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2.5">{scene.tries.map((t) => <button key={t.id} type="button" data-tour="integrations.try" disabled={b.busy} onClick={() => void play(app, t.id)} className="flex min-h-[48px] items-center gap-2 rounded-lg border border-brand-line bg-brand-soft px-4 text-[15px] font-semibold text-brand-link disabled:opacity-50"><Play size={16} />{t.say}</button>)}</div>
      <p role="status" className="mt-3 flex min-h-[44px] items-center gap-2 text-[15px] text-ink-strong">{mine && b.did ? <><Check size={18} className="shrink-0 text-good" />{b.did}</> : scene.not ?? `Press one, and see what goes ${scene.way === 'in' ? `over from ${name}` : scene.way === 'over' ? `over to ${name}` : 'over'}.`}</p>
    </div>
  );
}
