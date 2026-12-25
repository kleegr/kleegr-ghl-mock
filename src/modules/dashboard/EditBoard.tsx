/**
 * "Edit dashboard": a page of its own over everything, as in Kleegr. At the left what one can put in
 * (the gallery by groups, his own metrics, titles and pictures, and the colors), at the right the
 * dashboard itself. It keeps every change by itself; the two arrows take it back and bring it again.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownAZ, ArrowLeft, ArrowUpDown, Check, ChevronDown, ChevronUp, CircleCheck, Code, Heading, History, Image, LayoutGrid, List, Palette, Plus, Redo2, Search, StickyNote, Type, Undo2, X } from 'lucide-react';
import { out } from '@/canvas/home';
import { useStore } from '@/store/useStore';
import type { Pipeline } from '@/types';
import { Stars } from '@/components/shell/TopBar';
import { useShell } from '@/components/shell/useShell';
import { cx } from '@/utils';
import { DaysPick, type Compare } from './DaysPick';
import { NewMetric } from './NewMetric';
import { Popover } from './Popover';
import { WidgetGrid } from './WidgetGrid';
import { FIRST, groupsFor, metricOf, type Draw, type Metric } from './gallery';
import { ownMetrics, keepOwn } from './custom';
import { QUICK, WIDGET_CATALOG, WIDGET_META, type DashWidget, type DashboardConfig, type Days, type QuickId, type WidgetKind } from './dashboardData';
import type { MetricsCtx } from './metrics';
import { THEMES, themeStyle } from './themes';

const BLUE = 'text-[#004eeb]', FIELD = 'h-9 rounded-lg border border-line-strong bg-surface', SQUARE = `${FIELD} grid w-9 shrink-0 place-items-center text-ink-muted hover:bg-surface-sunken disabled:text-line-strong`;
/** The general ones, as they stand on the page from the start. */
const GENERAL = WIDGET_CATALOG.flatMap((g) => g.kinds).filter((k) => !k.startsWith('kpi')), LINE: Partial<Record<WidgetKind, string>> = { opportunityStatus: 'Compare Opportunities by status', opportunityValue: 'Compare Opportunity value by status', conversionRate: 'See your conversion rate and opportunity value', funnel: 'Compare conversion across stages', stageDistribution: 'Compare Opportunities by stage', tasksDue: 'See all your tasks', manualActions: 'See manual actions across campaigns', leadSourceReport: 'Compare leads by source', siteCount: 'See key Google Analytics metrics', siteChart: 'Track your Google Analytics views', googleProfile: 'See key Business Profile metrics', metaAds: 'See key Meta Ads metrics', googleAds: 'See key Google Ads metrics', salesEfficiency: 'See how efficiently Opportunities become sales' };
const DRAWN: Partial<Record<WidgetKind, Draw>> = { opportunityStatus: 'ring', opportunityValue: 'bars', conversionRate: 'ring', funnel: 'bars', stageDistribution: 'ring', tasksDue: 'table', manualActions: 'number', leadSourceReport: 'table', siteCount: 'number', siteChart: 'curve', googleProfile: 'number', metaAds: 'number', googleAds: 'number', salesEfficiency: 'number', leadSources: 'ring', revenueByMonth: 'bars', leadTrend: 'curve', recentActivity: 'table', appointments: 'table' };

/** The small picture in front of a card's name: a number, a ring, a curve, bars, a table. */
function Small({ draw, big }: { draw: Draw; big?: boolean }) {
  return (
    <span className={cx('grid shrink-0 place-items-center bg-[#f2f4f7]', big ? 'h-[84px] w-full rounded-t-md' : 'w-[80px] self-stretch rounded-l-md')}>
      {draw === 'number' ? <b className="grid h-[48px] w-[68px] place-items-center rounded bg-[#d1e0ff] text-base font-bold text-[#155eef]">123</b>
        : draw === 'ring' ? <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden><circle cx="22" cy="22" r="16" fill="none" stroke="#84caff" strokeWidth="10" /><circle cx="22" cy="22" r="16" fill="none" stroke="#1570ef" strokeWidth="10" strokeDasharray="46 101" transform="rotate(40 22 22)" /></svg>
          : draw === 'curve' ? <svg width="66" height="40" viewBox="0 0 66 40" aria-hidden><path d="M2 24 L14 18 L28 32 L42 22 L64 12" fill="none" stroke="#2e90fa" strokeWidth="2" strokeLinejoin="round" /><rect x="34" y="4" width="16" height="8" rx="2" fill="#101828" /></svg>
            : draw === 'bars' ? <svg width="56" height="40" viewBox="0 0 56 40" aria-hidden>{[36, 50, 24].map((w, i) => <rect key={w} x="2" y={5 + i * 12} width={w} height="7" rx="3.5" fill={['#1570ef', '#53b1fd', '#84caff'][i]} />)}</svg>
              : <svg width="58" height="40" viewBox="0 0 58 40" aria-hidden><rect x="1" y="1" width="56" height="38" rx="3" fill="#fff" stroke="#d0d5dd" /><rect x="1" y="1" width="56" height="10" fill="#d1e0ff" />{[18, 26, 34].map((y) => <path key={y} d={`M5 ${y}h48`} stroke="#d0d5dd" strokeWidth="2" />)}</svg>}
    </span>);
}
interface Item { key: string; name: string; line: string; draw: Draw; widget: { kind: WidgetKind } & Partial<DashWidget> }
const wide: Record<Draw, DashWidget['span']> = { number: 6, ring: 12, curve: 12, bars: 12, table: 24 };
const ofMetric = (m: Metric): Item => ({ key: m.id, name: m.name, line: m.line, draw: m.draw, widget: { kind: 'metric', metric: m.id, span: wide[m.draw] } });

function Row({ x, tiles, onAdd }: { x: Item; tiles: boolean; onAdd: (w: Item['widget']) => void }) {
  return (
    <button type="button" onClick={() => onAdd(x.widget)} title={`${x.name}: press to put it on the dashboard`} className={cx('flex w-full rounded-md border border-line bg-surface text-left hover:border-brand hover:shadow-card', tiles ? 'flex-col' : 'min-h-[63px]')}>
      <Small draw={x.draw} big={tiles} /><span className="min-w-0 flex-1 self-center px-2.5 py-2"><span className="block text-sm font-medium text-ink">{x.name}</span><span className="block truncate text-xs text-ink-muted">{x.line}</span></span>
    </button>);
}

export interface EditProps {
  board: DashboardConfig; widgets: DashWidget[]; ctx: MetricsCtx; pipelines: Pipeline[]; touched: boolean; days: Days; compare: Compare;
  onDays: (d: Days, c: Compare) => void; onBoard: (patch: Partial<DashboardConfig>) => void; onAdd: (w: Item['widget']) => void; onReorder: (next: DashWidget[]) => void; onChange: (id: string, patch: Partial<DashWidget>) => void; onRemove: (id: string) => void; onCopy: (w: DashWidget) => void; onNote: () => void; onSummary: () => void; onClose: () => void;
}
type Snap = { dashboards: DashboardConfig[]; parts: unknown; made: unknown; at: number };

export function EditBoard(p: EditProps) {
  const lists = useStore((s) => s.lists), dashboards = useStore((s) => s.dashboards), parts = useStore((s) => s.parts), made = useStore((s) => s.made), prefs = useStore((s) => s.prefs), own = useMemo(() => ownMetrics({ prefs }), [prefs]);
  const [side, setSide] = useState<'widget' | 'themes'>('widget'), [tab, setTab] = useState<'ready' | 'own' | 'elements'>('ready'), [q, setQ] = useState(''), [tiles, setTiles] = useState(false), [abc, setAbc] = useState(false), [open, setOpen] = useState<string[]>([]), [making, setMaking] = useState(false), [drop, setDrop] = useState<'versions' | 'filters' | null>(null), sheet = useRef<HTMLDivElement>(null);
  useEffect(() => { const was = useShell.getState().full; useShell.getState().setFull(true); return () => useShell.getState().setFull(was); }, []);

  // what was there before each change
  const now = useRef<Snap>({ dashboards, parts, made, at: Date.now() }), by = useRef(false), [past, setPast] = useState<Snap[]>([]), [ahead, setAhead] = useState<Snap[]>([]);
  useEffect(() => { const n = now.current; if (n.dashboards === dashboards && n.parts === parts && n.made === made) return; if (!by.current) { setPast((l) => [...l, n].slice(-40)); setAhead([]); } by.current = false; now.current = { dashboards, parts, made, at: Date.now() }; }, [dashboards, parts, made]);
  const put = (x: Snap) => { by.current = true; useStore.setState({ dashboards: x.dashboards, parts: x.parts, made: x.made } as never); };
  const back = () => { const x = past[past.length - 1]; if (!x) return; setPast(past.slice(0, -1)); setAhead([now.current, ...ahead]); put(x); }, again = () => { const x = ahead[0]; if (!x) return; setAhead(ahead.slice(1)); setPast([...past, now.current]); put(x); };

  const add = (w: Item['widget']) => { p.onAdd(w); setTimeout(() => sheet.current?.scrollTo({ top: sheet.current.scrollHeight, behavior: 'smooth' }), 60); };
  const groups = useMemo((): { name: string; list: Item[] }[] => [{ name: 'General', list: GENERAL.map((k): Item => ({ key: k, name: WIDGET_META[k].title, line: LINE[k] ?? WIDGET_META[k].description, draw: DRAWN[k] ?? 'number', widget: { kind: k } })) }, ...groupsFor(lists).map((g) => ({ name: g.name, list: g.list.map(ofMetric) }))], [lists]);
  const w = q.trim().toLowerCase(), found = groups.map((g) => ({ ...g, list: g.list.filter((x) => !w || `${x.name} ${x.line}`.toLowerCase().includes(w)) })).filter((g) => g.list.length), shown = abc ? [...found].sort((a, b) => a.name.localeCompare(b.name)) : found, first = FIRST.map((id) => metricOf(id, lists)).filter((m): m is Metric => !!m).map(ofMetric);
  const list = (l: Item[]) => <div className={cx(tiles ? 'grid grid-cols-2 gap-2.5' : 'space-y-2.5')}>{l.map((x) => <Row key={x.key} x={x} tiles={tiles} onAdd={add} />)}</div>;
  const filters = p.board.filters ?? [], half = (on: boolean) => cx('h-9 flex-1 text-sm font-semibold', on ? `bg-[#eff4ff] ${BLUE}` : 'bg-surface text-ink-muted hover:bg-surface-sunken');

  return out(
    <div data-real data-tour="dashboard.edit" role="dialog" aria-label="Edit dashboard" className="font-page fixed inset-0 z-[42] flex flex-col bg-[#f2f4f7] text-ink">
      <header className="flex h-[53px] shrink-0 items-center gap-2.5 border-b border-line bg-surface px-3">
        <button type="button" onClick={p.onClose} aria-label="Back to the dashboard" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink hover:bg-surface-sunken"><ArrowLeft size={18} /></button>
        <input key={p.board.id} aria-label="Name of the dashboard" defaultValue={p.board.name} onBlur={(e) => { const n = e.target.value.trim(); if (n && n !== p.board.name) p.onBoard({ name: n }); }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} className={cx(FIELD, 'w-[178px] min-w-0 px-2 text-sm outline-none focus:border-brand')} />
        <span role="status" className="flex items-center gap-1 rounded-full bg-[#ecfdf3] px-2 text-xs font-medium leading-5 text-[#027a48]"><CircleCheck size={13} />Saved</span>
        <span className="ml-auto flex items-center gap-2.5">
          <button type="button" aria-label="Take back" title="Undo" disabled={!past.length} onClick={back} className={SQUARE}><Undo2 size={17} /></button><button type="button" aria-label="Do it again" title="Redo" disabled={!ahead.length} onClick={again} className={SQUARE}><Redo2 size={17} /></button>
          <button type="button" aria-label="Note" title="Note" onClick={p.onNote} className={SQUARE}><StickyNote size={17} /></button>
          <DaysPick value={p.days} compare={p.compare} onChange={p.onDays} className={cx(FIELD, 'inline-flex items-center gap-2 px-3.5 text-sm font-semibold text-ink-muted hover:bg-surface-sunken')} />
          <button type="button" onClick={p.onSummary} className={cx(FIELD, 'inline-flex items-center gap-2 whitespace-nowrap px-3.5 text-sm font-semibold text-ink-muted hover:bg-surface-sunken')}>Dashboard summary<Stars size={17} /></button>
          <Popover open={drop === 'versions'} setOpen={(o) => setDrop(o ? 'versions' : null)} width="w-64" trigger={<button type="button" aria-label="Versions" title="Versions" aria-expanded={drop === 'versions'} onClick={() => setDrop(drop === 'versions' ? null : 'versions')} className={SQUARE}><History size={17} /></button>}>
            <p className="px-3 pb-1 pt-2.5 text-xs font-medium text-ink-gray">Versions</p><div className="max-h-[300px] overflow-y-auto pb-1"><p className="flex h-9 items-center gap-2 px-3 text-sm font-medium text-ink"><Check size={15} className="text-brand" />Now</p>{[...past].reverse().map((x, i) => <button key={x.at + i} type="button" onClick={() => { setPast(past.slice(0, past.length - 1 - i)); setAhead([]); put(x); setDrop(null); }} className="flex h-9 w-full items-center gap-2 px-3 pl-[35px] text-left text-sm text-ink-strong hover:bg-surface-sunken"><span className="flex-1">{new Date(x.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' })}</span><span className="font-semibold text-[#2970ff]">Restore</span></button>)}</div>
          </Popover>
        </span>
      </header>
      <div className="flex min-h-0 flex-1 gap-3 p-4 pr-3">
        <aside className="flex w-[360px] shrink-0 flex-col rounded-xl bg-surface px-4 pt-4 shadow-card">
          <div className="flex shrink-0 overflow-hidden rounded-lg border border-line-strong"><button type="button" aria-pressed={side === 'widget'} onClick={() => setSide('widget')} className={half(side === 'widget')}>Widget</button><span className="w-px bg-line-strong" /><button type="button" aria-pressed={side === 'themes'} onClick={() => setSide('themes')} className={half(side === 'themes')}>Themes</button></div>
          {side === 'themes' ? <div className="mt-5 grid grid-cols-3 gap-2.5">{THEMES.map((t) => <button key={t.id} type="button" aria-label={t.name} title={t.name} aria-pressed={(p.board.theme ?? 'gray') === t.id} onClick={() => p.onBoard({ theme: t.id })} className={cx('grid h-[98px] place-items-center rounded-lg border bg-surface shadow-card', (p.board.theme ?? 'gray') === t.id ? 'border-2 border-[#155eef]' : 'border-line hover:border-line-strong')}>
            <svg width="46" height="34" viewBox="0 0 46 34" aria-hidden><rect x=".5" y=".5" width="45" height="33" rx="2" fill={t.soft || '#f2f4f7'} stroke={t.line} />{[12, 8, 16, 20].map((h, i) => <rect key={h} x={6 + i * 6} y={28 - h} width="4" height={h} fill={t.line} />)}<circle cx="37" cy="21" r="4.500" fill="none" stroke={t.line} strokeWidth="2" /><path d="M5 5h9" stroke="#101828" strokeWidth="1.5" /></svg></button>)}
            <label aria-label="Your own color" title="Your own color" className={cx('relative grid h-[98px] cursor-pointer place-items-center rounded-lg border bg-surface shadow-card', p.board.theme?.startsWith('#') ? 'border-2 border-[#155eef]' : 'border-line')}><span className="grid h-10 w-12 place-items-center rounded bg-[#f2f4f7] text-ink-strong"><Palette size={20} /></span><input type="color" value={p.board.theme?.startsWith('#') ? p.board.theme : '#155eef'} onChange={(e) => p.onBoard({ theme: e.target.value })} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" /></label>
          </div> : <>
            <div role="tablist" className="mt-3 flex shrink-0 border-b border-line text-13 font-medium">{([['ready', 'Built-in'], ['own', 'Custom metrics'], ['elements', 'Elements']] as const).map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cx('-mb-px h-9 flex-auto border-b px-2', tab === id ? `border-[#004eeb] font-semibold ${BLUE}` : 'border-transparent text-ink-muted hover:text-ink')}>{label}</button>)}</div>
            {tab === 'ready' && <>
              <div className="mt-5 flex shrink-0 gap-2"><label className={cx(FIELD, 'flex min-w-0 flex-1 items-center gap-2 px-2.5 text-ink-gray focus-within:border-brand')}><Search size={16} className="shrink-0" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search widgets" aria-label="Search widgets" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label>
                <span className="flex shrink-0 overflow-hidden rounded-lg border border-line-strong">{([[true, LayoutGrid, 'As tiles'], [false, List, 'As a list']] as const).map(([v, I, l]) => <button key={l} type="button" aria-label={l} title={l} aria-pressed={tiles === v} onClick={() => setTiles(v)} className={cx('grid h-[34px] w-9 place-items-center', tiles === v ? `bg-[#eff4ff] ${BLUE}` : 'text-ink-muted')}><I size={17} /></button>)}</span>
                <button type="button" aria-label={abc ? 'In the usual order' : 'By name'} title={abc ? 'In the usual order' : 'By name'} aria-pressed={abc} onClick={() => setAbc(!abc)} className={cx(SQUARE, abc && `bg-[#eff4ff] ${BLUE}`)}>{abc ? <ArrowDownAZ size={17} /> : <ArrowUpDown size={17} />}</button></div>
              <div className="mt-4 min-h-0 flex-1 overflow-y-auto pb-4 pr-1.5">
                {!w && <><p className="mb-3 text-sm font-semibold text-ink">Recommended for your business</p>{list(first)}<p className="mb-1 mt-6 text-sm font-semibold text-ink">Browse by category</p></>}
                {shown.map((g) => { const on = !!w || open.includes(g.name); return <section key={g.name} className="border-b border-line last:border-0"><button type="button" aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== g.name) : [...open, g.name])} className="flex h-[58px] w-full items-center gap-2 text-left text-[15px] font-semibold text-ink">{on ? <ChevronUp size={15} className="shrink-0 text-ink-gray" /> : <ChevronDown size={15} className="shrink-0 text-ink-gray" />}<span className="min-w-0 flex-1 truncate">{g.name}</span><span className="rounded-full bg-[#ecfdf3] px-2 text-13 font-medium leading-6 text-[#027a48]">{g.list.length}</span></button>{on && <div className="pb-4">{list(g.list)}</div>}</section>; })}
                {!shown.length && <p className="py-8 text-center text-sm text-ink-gray">No widget with these words</p>}
                <p className="mt-6 text-center text-sm font-semibold text-ink">Can't find what you need?<button type="button" onClick={() => setTab('own')} className={cx('mx-auto mt-2.5 block', BLUE)}>Explore custom metrics</button></p>
              </div></>}
            {tab === 'own' && (own.length ? <div className="mt-4 min-h-0 flex-1 overflow-y-auto pb-4"><button type="button" onClick={() => setMaking(true)} className={cx('mb-3 flex h-9 w-full items-center justify-center gap-2 rounded-md bg-[#eff4ff] text-sm font-semibold', BLUE)}><Plus size={17} />Create custom metrics</button>
              <div className="space-y-2.5">{own.map((o) => <div key={o.id} className="group relative"><Row x={{ key: o.id, name: o.name, line: 'Made here', draw: o.draw, widget: { kind: 'metric', metric: `own:${o.id}`, span: wide[o.draw] } }} tiles={false} onAdd={add} /><button type="button" aria-label={`Delete ${o.name}`} onClick={() => keepOwn(own.filter((x) => x.id !== o.id))} className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-bad"><X size={14} /></button></div>)}</div></div>
              : <div className="pt-16 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#eff4ff] text-[#155eef]"><Hashes /></span><p className="mt-5 text-base font-semibold text-ink">Create your first custom metric!</p><p className="mx-auto mt-1 max-w-[290px] text-sm leading-5 text-ink-muted">Create metrics that suit your business needs either from scratch or clone an existing.</p><button type="button" onClick={() => setMaking(true)} className={cx('mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-[#eff4ff] px-4 text-sm font-semibold', BLUE)}><Plus size={17} />Create custom metrics</button></div>)}
            {tab === 'elements' && <div className="mt-5 grid grid-cols-2 gap-3.5">{([['title', 'Title', Heading], ['text', 'Text box', Type], ['embed', 'Embed', Code], ['image', 'Image', Image]] as const).map(([k, l, I]) => <button key={k} type="button" onClick={() => add({ kind: k })} className="flex h-[86px] flex-col items-center justify-center gap-2.5 rounded-lg border border-line bg-surface text-sm font-medium text-ink-strong shadow-card hover:border-brand"><I size={18} strokeWidth={1.6} />{l}</button>)}</div>}
          </>}
        </aside>
        <div ref={sheet} style={themeStyle(p.board.theme)} className="min-w-0 flex-1 overflow-y-auto rounded-xl bg-[#f9fafb] px-4 pb-6">
          <div className="flex h-[50px] items-center gap-2 text-sm">
            <Popover open={drop === 'filters'} setOpen={(o) => setDrop(o ? 'filters' : null)} align="left" width="w-56" trigger={<button type="button" aria-expanded={drop === 'filters'} onClick={() => setDrop(drop === 'filters' ? null : 'filters')} className={cx('flex h-7 items-center gap-2 border-r border-line pr-3 font-semibold', BLUE)}><Plus size={16} />Quick filters</button>}>
              <div className="py-1">{(Object.keys(QUICK) as QuickId[]).map((k) => <button key={k} type="button" aria-pressed={filters.includes(k)} onClick={() => p.onBoard({ filters: filters.includes(k) ? filters.filter((x) => x !== k) : [...filters, k] })} className="flex h-9 w-full items-center gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken"><span className="flex-1">{QUICK[k]}</span>{filters.includes(k) && <Check size={15} className="text-brand" />}</button>)}</div>
            </Popover>
            {filters.map((k) => <span key={k} className="flex h-7 items-center gap-1.5 rounded-full bg-[#eff4ff] pl-3 pr-1.5 text-13 font-medium text-[#004eeb]">{QUICK[k]}<button type="button" aria-label={`Take the filter ${QUICK[k]} out`} onClick={() => p.onBoard({ filters: filters.filter((x) => x !== k) })} className="grid h-5 w-5 place-items-center rounded-full hover:bg-brand/10"><X size={13} /></button></span>)}
          </div>
          <WidgetGrid widgets={p.widgets} ctx={p.ctx} pipelines={p.pipelines} editing touched={p.touched} onReorder={p.onReorder} onChange={p.onChange} onRemove={p.onRemove} onCopy={p.onCopy} />
          {!p.widgets.length && <p className="grid min-h-[320px] place-items-center rounded-lg border border-dashed border-line-strong text-sm text-ink-gray">Press a widget at the left, and it stands here.</p>}
        </div>
      </div>
      {making && <NewMetric onClose={() => setMaking(false)} onMade={(o) => { keepOwn([...own, o]); setMaking(false); add({ kind: 'metric', metric: `own:${o.id}`, span: wide[o.draw] }); }} />}
    </div>);
}
const Hashes = () => <b className="text-lg font-bold">123</b>;
