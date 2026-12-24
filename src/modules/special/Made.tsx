/** Lane 7. The own page of every trade but two: what its file says, drawn as rows by day, as cards, or as a table with days or hours on top. What's open stands beside it, with what can be done. */
import { useMemo, useState } from 'react';
import { Check, ChevronRight, CircleAlert, X } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import { Avatar } from '@/components/ui/primitives';
import type { Clash } from '@/data/industries';
import { rowsOf, type Beside as Side, type Card, type Cell, type Grid, type Part, type Press, type Special, type Tone } from '@/data/industries/kit';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { press, pressMain, Spot, useSay } from './bits';
import { cardsOf, run } from './doing';

const SOFT: Record<Tone, string> = { good: 'bg-good-soft text-good', warn: 'bg-warn-soft text-warn', bad: 'bg-bad-soft text-bad', blue: 'bg-brand-soft text-brand-link', quiet: 'bg-surface-panel text-ink-gray' };
const DOT: Record<Tone, string> = { good: 'bg-good', warn: 'bg-warn', bad: 'bg-bad', blue: 'bg-brand', quiet: 'bg-line-strong' };
const Label = ({ tag }: { tag: [string, Tone] }) => <span className={cx('shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums', SOFT[tag[1]])}>{tag[0]}</span>;

export function Made({ special, clashes }: { special: Special; clashes: Clash[] }) {
  const lists = useStore((s) => s.lists), contacts = useStore((s) => s.contacts), appointments = useStore((s) => s.appointments), focus = useStore((s) => s.focus), [picked, setPicked] = useState<string>();
  const page = useMemo(() => special.page!(rowsOf(useStore.getState())), [special, lists, contacts, appointments]), all = cardsOf(page), there = (id?: string) => (id && page.beside(id) ? id : undefined);
  const wrong = (id: string) => clashes.some((c) => c.records.some((r) => r.id === id)), open = there(picked) ?? there(focus?.kind === 'row' ? focus.id : undefined) ?? all.find((c) => wrong(c.id) && page.beside(c.id))?.id ?? there(page.first) ?? all.find((c) => page.beside(c.id))?.id, side = open ? page.beside(open) : undefined;
  const boxes = special.view === 'units' || special.view === 'classes';
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      <div className="min-w-0 flex-1 space-y-5">
        {page.grid && <Table grid={page.grid} open={open} wrong={wrong} pick={setPicked} />}
        {page.groups?.map((g) => (
          <section key={g.title}>
            <h2 className="mb-2 flex items-baseline gap-2 text-sm font-semibold text-ink"><span>{g.title}</span>{g.under && <span className="text-13 font-normal text-ink-subtle">{g.under}</span>}</h2>
            <div className={boxes ? 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3' : 'space-y-2'}>{g.cards.map((c) => (boxes ? <Box key={c.id} c={c} open={open === c.id} bad={c.bad || wrong(c.id)} pick={() => setPicked(c.id)} /> : <Line key={c.id} c={c} open={open === c.id} bad={c.bad || wrong(c.id)} pick={() => setPicked(c.id)} />))}</div>
            {!g.cards.length && <p className="text-13 text-ink-subtle">Nothing here right now.</p>}
          </section>))}
        {!!page.below?.length && <div className="grid gap-3 md:grid-cols-2">{page.below.map((p) => <section key={p.head} className="rounded-xl border border-line bg-surface pb-2 shadow-xs"><Rows part={p} /></section>)}</div>}
      </div>
      {side && <Beside key={open} side={side} close={() => setPicked(undefined)} />}
    </div>
  );
}
const frame = (open: boolean, bad?: boolean) => cx('w-full cursor-pointer rounded-xl border bg-surface text-left shadow-xs', open ? 'border-brand ring-1 ring-brand' : bad ? 'border-bad/50' : 'border-line hover:border-line-strong');
const Dots = ({ l }: { l: [string, Tone][] }) => <span className="flex flex-wrap gap-1">{l.map(([w, t], i) => <span key={i} title={w} aria-label={w} className={cx('h-2 w-5 rounded-full', DOT[t])} />)}</span>;
const Bar = ({ now, of }: { now: number; of: number }) => <span className="block h-1.5 w-full overflow-hidden rounded-full bg-surface-panel"><span className="block h-full rounded-full bg-brand" style={{ width: `${of ? Math.min(100, (now / of) * 100) : 0}%` }} /></span>;
function Line({ c, open, bad, pick }: { c: Card; open: boolean; bad?: boolean; pick: () => void }) {
  return (
    <button type="button" data-id={c.id} onClick={pick} className={cx(frame(open, bad), 'flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 xl:gap-x-5')}>
      {c.at && <span className="w-[88px] shrink-0"><span className="block text-sm font-semibold tabular-nums text-ink">{c.at}</span>{c.atUnder && <span className="block text-xs tabular-nums text-ink-gray">{c.atUnder}</span>}</span>}
      <span className="min-w-[150px] flex-1 basis-44"><span className="flex items-center gap-1.5 text-sm font-semibold text-ink">{bad && <CircleAlert className="h-4 w-4 shrink-0 text-bad" />}<span className="truncate">{c.title}</span></span>{c.under && <span className="block truncate text-13 text-ink-gray">{c.under}</span>}{c.done && <span className="mt-1.5 block max-w-[220px]"><Bar now={c.done[0]} of={c.done[1]} /></span>}</span>
      {c.people && <span className="flex min-w-0 flex-[2] basis-56 flex-wrap gap-x-1 gap-y-2">{c.people.map((p, i) => <Spot key={p.id ?? i} name={p.name} state={p.state ?? (p.name ? 'yes' : 'open')} bad={p.bad} />)}</span>}
      {c.dots && <Dots l={c.dots} />}
      {c.facts?.map(([k, v]) => <span key={k} className="hidden w-[104px] shrink-0 xl:block"><span className="block truncate text-xs text-ink-subtle">{k}</span><span className="block truncate text-13 font-medium text-ink-strong">{v}</span></span>)}
      {c.sum && <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">{c.sum}</span>}
      {c.tag && <Label tag={c.tag} />}
    </button>
  );
}
function Box({ c, open, bad, pick }: { c: Card; open: boolean; bad?: boolean; pick: () => void }) {
  return (
    <button type="button" data-id={c.id} onClick={pick} className={cx(frame(open, bad), 'flex min-h-[112px] flex-col gap-2 px-4 py-3')}>
      <span className="flex w-full items-start gap-2"><span className="min-w-0 flex-1"><span className="flex items-center gap-1.5 text-sm font-semibold text-ink">{bad && <CircleAlert className="h-4 w-4 shrink-0 text-bad" />}<span className="truncate">{c.title}</span></span>{c.under && <span className="block truncate text-13 text-ink-gray">{c.under}</span>}</span>{c.tag && <Label tag={c.tag} />}</span>
      {c.facts && <span className="grid w-full grid-cols-2 gap-x-3 gap-y-1">{c.facts.map(([k, v]) => <span key={k} className="min-w-0"><span className="block truncate text-11 text-ink-subtle">{k}</span><span className="block truncate text-13 font-medium text-ink-strong">{v}</span></span>)}</span>}
      {c.people && <span className="flex flex-wrap gap-1">{c.people.map((p, i) => <Spot key={p.id ?? i} name={p.name} size={32} state={p.state ?? (p.name ? 'yes' : 'open')} bad={p.bad} />)}</span>}
      {(c.done || c.dots || c.sum) && <span className="mt-auto flex w-full items-center gap-3">{c.dots && <Dots l={c.dots} />}{c.done && <Bar now={c.done[0]} of={c.done[1]} />}{c.sum && <span className="ml-auto shrink-0 text-sm font-semibold tabular-nums text-ink">{c.sum}</span>}</span>}
    </button>
  );
}
const CELL: Record<Tone | 'open', string> = { good: 'bg-good-soft text-good', warn: 'bg-warn-soft text-warn', bad: 'bg-bad-soft text-bad ring-1 ring-bad', blue: 'bg-brand-soft text-brand-link', quiet: 'bg-surface-panel text-ink-gray', open: 'border border-dashed border-line-strong text-ink-subtle' };
function Table({ grid, open, wrong, pick }: { grid: Grid; open?: string; wrong: (id: string) => boolean; pick: (id: string) => void }) {
  const cols = { gridTemplateColumns: `minmax(104px,1.3fr) repeat(${grid.cols.length}, minmax(52px,1fr))` };
  const cell = (c: Cell, i: number) => { const bad = c.bad || (!!c.id && wrong(c.id)), look = cx('min-w-0 rounded-lg px-2 py-1.5 text-left', c.tone || bad ? CELL[bad ? 'bad' : c.tone!] : '', c.id && open === c.id && 'ring-2 ring-brand'), words = <><span className="block truncate text-xs font-semibold">{c.words}</span>{c.under && <span className="block truncate text-11 opacity-80">{c.under}</span>}</>; return c.id ? <button key={i} type="button" data-id={c.id} onClick={() => pick(c.id!)} style={{ gridColumn: `span ${c.span ?? 1}` }} className={look}>{words}</button> : <span key={i} style={{ gridColumn: `span ${c.span ?? 1}` }} className={look}>{words}</span>; };
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface p-3 shadow-xs">
      <div className="min-w-[620px] space-y-1.5">
        <div className="grid gap-1.5 pb-1" style={cols}><span />{grid.cols.map(([w, u], i) => <span key={i} className="min-w-0 px-1 text-center"><span className="block truncate text-xs font-semibold text-ink-strong">{w}</span>{u && <span className="block truncate text-11 text-ink-subtle">{u}</span>}</span>)}</div>
        {grid.rows.map((r) => <div key={r.id} className="grid items-stretch gap-1.5 border-t border-line pt-1.5" style={cols}><button type="button" data-id={r.id} onClick={() => pick(r.id)} className={cx('min-w-0 rounded-lg px-1.5 py-1 text-left hover:bg-surface-sunken', open === r.id && 'bg-brand-soft')}><span className="block truncate text-13 font-semibold text-ink">{r.title}</span>{r.under && <span className="block truncate text-11 text-ink-gray">{r.under}</span>}</button>{r.cells.map(cell)}</div>)}
      </div>
    </div>
  );
}
function Beside({ side, close }: { side: Side; close: () => void }) {
  const go = useGo();
  return (
    <aside data-tour="special.beside" className="w-full shrink-0 rounded-xl border border-line bg-surface pb-3 shadow-xs lg:sticky lg:top-0 lg:w-[340px] xl:w-[372px]">
      <header className="flex items-start gap-2 border-b border-line px-4 py-3">
        <div className="min-w-0 flex-1"><h3 className="text-base font-semibold leading-snug text-ink">{side.title}</h3>{side.under && <p className="text-13 text-ink-gray">{side.under}</p>}</div>
        {side.who && <button type="button" aria-label="Open the customer" title="Open the customer" onClick={() => go('/contacts', ['contact', String(side.who)])} className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><ChevronRight className="h-4 w-4" /></button>}
        <button type="button" aria-label="Close" onClick={close} className="rounded-md p-1 text-ink-gray hover:bg-surface-sunken lg:hidden"><X className="h-4 w-4" /></button>
      </header>
      {!!side.facts?.length && <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 border-b border-line px-4 py-3">{side.facts.map(([k, v]) => <div key={k} className="min-w-0"><dt className="truncate text-xs text-ink-gray">{k}</dt><dd className="text-sm font-medium text-ink">{v}</dd></div>)}</dl>}
      {!!side.press?.length && <div className="flex flex-wrap gap-2 border-b border-line px-4 py-3">{side.press.map((p) => <Button key={p.label} p={p} />)}</div>}
      {side.parts.map((p) => <Rows key={p.head} part={p} />)}
    </aside>
  );
}
function Button({ p, small }: { p: Press; small?: boolean }) {
  const toast = useSay();
  return <button type="button" data-press={p.label} disabled={p.off} onClick={(e) => { e.stopPropagation(); run(p.does); toast(p.say); }} className={cx(p.main && !p.off ? pressMain : press, small && 'h-8 px-2.5 text-xs')}>{p.label}</button>;
}
function Rows({ part }: { part: Part }) {
  const d = useStore((s) => s.contacts), name = (id: unknown) => { const c = d.find((x) => x.id === id); return c ? `${c.firstName} ${c.lastName}`.trim() : ''; };
  return (
    <>
      <h4 className="px-4 pb-1 pt-3 text-13 font-semibold text-ink-gray">{part.head}</h4>
      <ul className="px-2">
        {part.rows.map((r, i) => (
          <li key={r.id ?? i} data-id={r.id} className={cx('flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-lg px-2 py-1.5', r.bad && 'bg-bad-soft')}>
            {r.who ? <Avatar name={name(r.who)} size="sm" /> : r.done !== undefined && <span className={cx('grid h-5 w-5 shrink-0 place-items-center rounded-full border', r.done ? 'border-good bg-good text-white' : 'border-line-strong')}>{r.done && <Check className="h-3 w-3" />}</span>}
            <span className="min-w-0 flex-1 basis-32"><span className="block truncate text-sm font-medium text-ink">{r.title}</span>{r.under && <span className={cx('block text-xs', r.bad ? 'text-bad' : 'text-ink-gray')}>{r.under}</span>}</span>
            {r.tag && <Label tag={r.tag} />}{r.press?.map((p) => <Button key={p.label} p={p} small />)}
          </li>))}
        {!part.rows.length && <li className="px-2 py-1.5 text-13 text-ink-subtle">{part.none ?? 'Nothing.'}</li>}
      </ul>
    </>
  );
}
