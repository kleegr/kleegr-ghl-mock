/** Lane 7. The own page of every trade but two: what its file says, drawn as rows by day, as cards, or as a table with days or hours on top. What's open stands beside it, with what can be done. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, CircleAlert, X } from 'lucide-react';
import { Mine } from '@/parts/Own';
import { useGo } from '@/components/shell/useGo';
import { Avatar } from '@/components/ui/primitives';
import type { Clash } from '@/data/industries';
import { rowsOf, type Beside as Side, type Card, type Cell, type Grid, type Page, type Part, type Press, type Special, type Tone } from '@/data/industries/kit';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { press, pressMain, Spot, useSay } from './bits';
import { Columns } from './Columns';
import { keepOpen, keptOpen } from './kept';
import { useShown } from './shown';
import { cardsOf, pageNow, picked, pressesOf, run, useWaiting } from './doing';
import { useTalk } from './begin';
import { Now, Take, Talk, useAsked } from './Talk';
import { usePulse } from './pulse';
import { usePhonesOff } from '@/people/phones';

const SOFT: Record<Tone, string> = { good: 'bg-good-soft text-good', warn: 'bg-warn-soft text-warn', bad: 'bg-bad-soft text-bad', blue: 'bg-brand-soft text-brand-link', quiet: 'bg-surface-panel text-ink-gray' };
const DOT: Record<Tone, string> = { good: 'bg-good', warn: 'bg-warn', bad: 'bg-bad', blue: 'bg-brand', quiet: 'bg-line-strong' };
const Label = ({ tag }: { tag: [string, Tone] }) => <span className={cx('shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums', SOFT[tag[1]])}>{tag[0]}</span>;

export function Made({ special, clashes }: { special: Special; clashes: Clash[] }) {
  const lists = useStore((s) => s.lists), contacts = useStore((s) => s.contacts), appointments = useStore((s) => s.appointments), estimates = useStore((s) => s.estimates), invoices = useStore((s) => s.invoices), tasks = useStore((s) => s.tasks), focus = useStore((s) => s.focus), [picked, setPicked] = useState<string>();
  const page = useMemo(() => { const p = special.page!(rowsOf(useStore.getState())); /* one card that can't be drawn never takes the whole page with it */ return { ...p, beside: (id: string) => { try { return p.beside(id); } catch { return undefined; } } }; }, [special, lists, contacts, appointments, estimates, invoices, tasks]), all = cardsOf(page), there = (id?: string) => (id && page.beside(id) ? id : undefined);
  const wrong = (id: string) => clashes.some((c) => c.records.some((r) => r.id === id)), last = useRef<string | undefined>(keptOpen()), open = there(picked) ?? there(focus?.kind === 'row' ? focus.id : undefined) ?? there(last.current) ?? all.find((c) => wrong(c.id) && page.beside(c.id))?.id ?? there(page.first) ?? all.find((c) => page.beside(c.id))?.id, side = open ? page.beside(open) : undefined;
  const lit = useShown((q) => q.n); useEffect(() => { const f = useShown.getState().ids.find((i) => there(i) && all.some((c) => c.id === i)); if (f) setPicked(f); }, [lit]); // eslint-disable-line react-hooks/exhaustive-deps
  last.current = open; keepOpen(open); // what was open stays open, also when the red mark on it is gone
  const boxes = special.view === 'units' || special.view === 'classes';
  return (
    <Columns below={page.below} long={all.length > 12 || (page.grid?.rows.length ?? 0) > 12} side={side && <Beside key={open} id={open} there={(x) => !!page.beside(x) || !!page.below?.some((b) => b.rows.some((r) => r.id === x))} side={side} close={() => setPicked(undefined)} />}>
        {page.grid && !page.under && <Table grid={page.grid} open={open} wrong={wrong} pick={setPicked} />}
        {page.groups?.map((g, i) => (
          <section key={g.title}>
            <h2 className="mb-2 flex items-baseline gap-2 text-sm font-semibold text-ink"><span>{g.title}</span>{g.under && <span className="text-13 font-normal text-ink-subtle">{g.under}</span>}{page.marks && !i && <span className="ml-auto text-xs font-normal text-ink-subtle">{page.marks}</span>}</h2>
            <div className={boxes ? 'grid gap-3' : 'space-y-2'} style={boxes ? { gridTemplateColumns: 'repeat(auto-fill, minmax(264px, 1fr))' } : undefined}>{g.cards.map((c) => (boxes ? <Box key={c.id} c={c} open={open === c.id} bad={c.bad || wrong(c.id)} pick={() => setPicked(c.id)} /> : <Line key={c.id} c={c} open={open === c.id} bad={c.bad || wrong(c.id)} pick={() => setPicked(c.id)} />))}</div>
            {!g.cards.length && <p className="text-13 text-ink-subtle">Nothing here right now.</p>}
          </section>))}
        {page.grid && page.under && <section data-part={page.grid.title}>{page.grid.title && <h2 className="mb-2 text-sm font-semibold text-ink">{page.grid.title}</h2>}<Table grid={page.grid} open={open} wrong={wrong} pick={setPicked} /></section>}
    </Columns>
  );
}
const frame = (open: boolean, bad?: boolean) => cx('w-full cursor-pointer rounded-xl border bg-surface text-left shadow-xs', open ? 'border-brand ring-1 ring-brand' : bad ? 'border-bad/50' : 'border-line hover:border-line-strong');
const Dots = ({ l }: { l: [string, Tone][] }) => <span className="flex flex-wrap gap-1">{l.map(([w, t], i) => <span key={i} title={w} aria-label={w} className={cx('h-2 w-3.5 rounded-full xl:w-5', DOT[t])} />)}</span>;
const Bar = ({ now, of }: { now: number; of: number }) => <span className="block h-1.5 w-full overflow-hidden rounded-full bg-surface-panel"><span className="block h-full rounded-full bg-brand" style={{ width: `${of ? Math.min(100, (now / of) * 100) : 0}%` }} /></span>;
function Line({ c, open, bad, pick }: { c: Card; open: boolean; bad?: boolean; pick: () => void }) {
  const lit = usePulse(c.id, `${c.title}${c.tag?.[0]}${c.sum}${c.at}`);
  return (
    <button type="button" data-id={c.id} onClick={pick} className={cx(frame(open, bad), lit, 'flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 2xl:gap-x-5')}>
      {c.at && <span className="w-[78px] shrink-0 xl:w-[88px]"><span className="block text-sm font-semibold tabular-nums text-ink">{c.at}</span>{c.atUnder && <span className="block text-xs tabular-nums text-ink-gray">{c.atUnder}</span>}</span>}
      <span className="min-w-[124px] flex-1 basis-32 xl:min-w-[150px] xl:basis-44"><span className="flex items-center gap-1.5 text-sm font-semibold text-ink">{bad && <CircleAlert className="h-4 w-4 shrink-0 text-bad" />}<span className="truncate">{c.title}</span></span>{c.under && <span className="block truncate text-13 text-ink-gray">{c.under}</span>}{c.done && <span className="mt-1.5 block max-w-[220px]"><Bar now={c.done[0]} of={c.done[1]} /></span>}</span>
      {c.people && <span className="flex min-w-0 flex-[2] basis-56 flex-wrap gap-x-1 gap-y-2">{c.people.map((p, i) => <Spot key={p.id ?? i} name={p.name} state={p.state ?? (p.name ? 'yes' : 'open')} bad={p.bad} />)}</span>}
      {c.dots && <Dots l={c.dots} />}
      {/* what doesn't fit beside an open phone wraps out of sight, and the price stays where it is */}
      {!!c.facts?.length && <span className={cx('flex h-9 flex-wrap justify-end gap-x-3 gap-y-4 overflow-hidden', c.dots ? 'min-w-0 basis-0' : 'min-w-[88px] basis-[88px]')} style={{ flexGrow: 0.7 * c.facts.length }}><i className="-mr-3 h-9 w-0" />{c.facts.map(([k, v]) => <span key={k} className="w-[88px] 2xl:w-[104px] shrink-0"><span className="block truncate text-xs text-ink-subtle">{k}</span><span className="block truncate text-13 font-medium text-ink-strong">{v}</span></span>)}</span>}
      {(c.sum || c.tag) && <span className={cx('flex shrink-0 flex-col items-end gap-1', c.dots && 'min-w-[128px]')}>{c.sum && <span className="text-sm font-semibold tabular-nums text-ink">{c.sum}</span>}{c.tag && <Label tag={c.tag} />}</span>}
    </button>
  );
}
function Box({ c, open, bad, pick }: { c: Card; open: boolean; bad?: boolean; pick: () => void }) {
  const lit = usePulse(c.id, `${c.title}${c.tag?.[0]}${c.sum}`);
  return (
    <button type="button" data-id={c.id} onClick={pick} className={cx(frame(open, bad), lit, 'flex min-h-[112px] flex-col gap-2 px-4 py-3')}>
      <span className="flex w-full items-start gap-2"><span className="min-w-0 flex-1"><span className="flex items-center gap-1.5 text-sm font-semibold text-ink">{bad && <CircleAlert className="h-4 w-4 shrink-0 text-bad" />}<span className="truncate">{c.title}</span></span>{c.under && <span className="block truncate text-13 text-ink-gray">{c.under}</span>}</span>{c.tag && <Label tag={c.tag} />}</span>
      {c.facts && <span className="grid w-full grid-cols-2 gap-x-3 gap-y-1">{c.facts.map(([k, v]) => <span key={k} className="min-w-0"><span className="block truncate text-11 text-ink-subtle">{k}</span><span className="block truncate text-13 font-medium text-ink-strong">{v}</span></span>)}</span>}
      {c.people && <span className="flex flex-wrap gap-1">{c.people.map((p, i) => <Spot key={p.id ?? i} name={p.name} size={32} state={p.state ?? (p.name ? 'yes' : 'open')} bad={p.bad} />)}</span>}
      {(c.done || c.dots || c.sum) && <span className="mt-auto flex w-full items-center gap-3">{c.dots && <Dots l={c.dots} />}{c.done && <Bar now={c.done[0]} of={c.done[1]} />}{c.sum && <span className="ml-auto shrink-0 text-sm font-semibold tabular-nums text-ink">{c.sum}</span>}</span>}
    </button>
  );
}
const CELL: Record<Tone | 'open', string> = { good: 'bg-good-soft text-good', warn: 'bg-warn-soft text-warn', bad: 'bg-bad-soft text-bad ring-1 ring-bad', blue: 'bg-brand-soft text-brand-link', quiet: 'bg-surface-panel text-ink-gray', open: 'border border-dashed border-line-strong text-ink-subtle' };
function Square({ c, at, open, bad, pick }: { c: Cell; at: string; open?: string; bad: boolean; pick: () => void }) {
  const lit = usePulse(at, `${c.words}${c.under}${c.tone}`), look = cx('flex min-w-0 flex-col justify-center rounded-lg px-2 py-1.5 text-left', c.tone || bad ? CELL[bad ? 'bad' : c.tone!] : '', c.id && open === c.id && 'ring-2 ring-brand', c.spill && 'relative z-[1]', lit), over = c.spill ? { width: '210%' } : undefined, words = <><span className="block truncate text-xs font-semibold" style={over}>{c.words}</span>{c.under && <span className="block truncate text-11 opacity-80" style={over}>{c.under}</span>}</>, style = { gridColumn: `span ${c.span ?? 1}` };
  return c.words || c.id ? <button type="button" data-id={c.id} onClick={pick} style={style} className={look}>{words}</button> : <span style={style} className={look}>{words}</span>;
}
function Table({ grid, open, wrong, pick }: { grid: Grid; open?: string; wrong: (id: string) => boolean; pick: (id: string) => void }) {
  const tight = grid.cols.length > 12, cols = { gridTemplateColumns: `${grid.narrow ? '64px' : 'minmax(112px,1.6fr)'} repeat(${grid.cols.length}, minmax(${tight ? 38 : 44}px,1fr))`, columnGap: tight ? 3 : undefined };
  return (
    <div data-made-grid className="overflow-x-auto rounded-xl border border-line bg-surface p-3 shadow-xs">
      <div className="min-w-[560px] space-y-1.5">
        <div className="grid gap-1.5 pb-1" style={cols}><span />{grid.cols.map(([w, u], i) => <span key={i} className="min-w-0 px-1 text-center"><span className="block truncate text-xs font-semibold text-ink-strong">{w}</span>{u && <span className="block truncate text-11 text-ink-subtle">{u}</span>}</span>)}</div>
        {grid.rows.map((r, i) => <div key={r.id} className={r.group && r.group !== grid.rows[i - 1]?.group ? 'pt-1.5' : ''}>{r.group && r.group !== grid.rows[i - 1]?.group && <h2 className="pb-1.5 pl-1.5 text-13 font-semibold text-ink">{r.group}</h2>}<div className="grid items-stretch gap-1.5 border-t border-line pt-1.5" style={cols}><button type="button" data-id={r.id} onClick={() => pick(r.id)} className={cx('min-w-0 rounded-lg px-1.5 py-1 text-left hover:bg-surface-sunken', open === r.id && 'bg-brand-soft')}><span className="block truncate text-13 font-semibold text-ink">{r.title}</span>{r.under && <span className="block truncate text-11 text-ink-gray">{r.under}</span>}</button>{r.cells.map((c, i) => <Square key={i} c={c} at={`${r.id}/${i}`} open={open} bad={c.bad || (!!c.id && wrong(c.id))} pick={() => pick(c.id ?? r.id)} />)}</div></div>)}
      </div>
    </div>
  );
}
/** Only this, big, on the empty screen: its name, the lines that count, and its buttons (pieces.tsx). */
export function OneThing({ id, only, press }: { id: string; only?: string[]; press?: string[] }) {
  useStore((s) => s.lists); useStore((s) => s.invoices); useStore((s) => s.papers); useStore((s) => s.estimates); const p = pageNow(), b = (() => { try { return p?.beside(id); } catch { return undefined; } })(); if (!b) return <p className="p-10 text-center text-base text-ink-muted">It isn&rsquo;t here any more.</p>;
  const has = (l: string[], w: string) => l.some((x) => w.toLowerCase().includes(x.toLowerCase()));
  return <div data-thing><Beside id={id} side={{ ...b, who: undefined, facts: only ? b.facts?.filter(([k]) => has(only, k)) : b.facts?.slice(0, 2), press: press ? pressesOf(id).filter((x) => has(press, x.label)).slice(0, 2).map((x, _, l) => ({ ...x, main: l.length === 1 || x.main })) : b.press?.slice(0, 2), parts: b.parts.filter((x) => only && has(only, x.head)) }} close={() => undefined} there={() => true} alone /></div>;
}
/** Only these boxes of what stands below his list, one under the other: his buildings, one line each. */
/** Nobody said which lines: then what he has open, one line each, the late ones on top. */
const allOfIt = (p: Page): Part => { const l = (p.groups ?? []).flatMap((g, i) => g.cards.map((c) => ({ c, i }))).sort((a, b) => Number(!!b.c.bad) - Number(!!a.c.bad) || a.i - b.i); return { head: nowIndustry()?.special.name ?? 'Yours', rows: l.slice(0, 7).map(({ c }) => ({ id: c.id, title: c.title, under: c.under, tag: c.tag ?? (c.sum ? [c.sum, 'quiet'] : undefined), bad: c.bad })) }; };
export function OneLines({ heads }: { heads: string[] }) {
  useStore((s) => s.lists); useStore((s) => s.invoices); useStore((s) => s.messages); const p0 = pageNow(), some = p0?.below?.filter((p) => heads.some((h) => p.head.toLowerCase().startsWith(h.toLowerCase()))) ?? [], l = some.length || !p0 ? some : [allOfIt(p0)];
  return <div data-lines-only className="space-y-3 p-4">{l.map((p) => <section key={p.head} className="rounded-xl border border-line bg-surface pb-2"><Rows part={p} box /></section>)}</div>;
}
function Beside({ id, side, close, there, alone }: { id?: string; side: Side; close: () => void; there: (id: string) => boolean; /** Nothing but this one: a talk that belongs to another one stays away. */ alone?: boolean }) {
  const go = useGo(), said = <Talk place={id} open={!alone} there={there} lines={side.parts.flatMap((p) => p.rows.map((r) => r.who).filter(Boolean))} className="empty:hidden" />;
  return (
    <aside data-tour="special.beside" data-talk={id} className="w-full rounded-xl border border-line bg-surface pb-3 shadow-xs">
      <header className="flex items-start gap-2 border-b border-line px-4 py-3">
        <div className="min-w-0 flex-1"><h3 className="text-base font-semibold leading-snug text-ink">{side.title}</h3>{side.under && <p className="text-13 text-ink-gray">{side.under}</p>}</div>
        {side.who && <button type="button" aria-label="Open the customer" title="Open the customer" onClick={() => go('/contacts', ['contact', String(side.who)])} className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><ChevronRight className="h-4 w-4" /></button>}
        <button type="button" aria-label="Close" onClick={close} className="rounded-md p-1 text-ink-gray hover:bg-surface-sunken lg:hidden"><X className="h-4 w-4" /></button>
      </header>
      {!!side.facts?.length && <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 border-b border-line px-4 py-3">{side.facts.map(([k, v]) => <div key={k} className="min-w-0"><dt className="truncate text-xs text-ink-gray">{k}</dt><dd className="text-sm font-medium text-ink">{v}</dd></div>)}</dl>}
      {!!side.press?.length && <div className="flex flex-wrap gap-2 border-b border-line px-4 py-3">{side.press.map((p) => <Button key={p.label} p={p} id={id} />)}<Waits id={id} />{said}</div>}
      {!side.press?.length && <div className="px-4 pt-3 empty:hidden">{said}</div>}
      {side.parts.map((p) => <Rows key={p.head} part={p} card={id} />)}
      <Mine id={id} className="px-4 pt-3" />
    </aside>
  );
}
/** Between the press and the answer: who has to write back. */
function Waits({ id }: { id?: string }) {
  const off = usePhonesOff(), l = useWaiting((s) => (id && !off ? s.on[id] : undefined)), first = useStore((s) => (l?.length ? s.contacts.find((c) => c.id === l[0]) : undefined));
  return l?.length ? <p data-waits className="w-full text-xs text-ink-gray">{l.length > 1 ? `${l.length} have the text. The answers are on their way` : `${first?.firstName ?? 'They'} has it. Waiting for the answer`}<span className="animate-pulse">...</span></p> : null;
}
function Button({ p, small, id }: { p: Press; small?: boolean; id?: string }) {
  const rests = useWaiting((s) => !!(id && s.on[id])), toast = useSay(), [asks, setAsks] = useState(false), look = cx(p.main && !p.off && !rests ? pressMain : press, rests && 'opacity-50', small && 'h-8 px-2.5 text-xs');
  if (asks && p.pick) return <span className="flex w-full flex-wrap gap-1.5 rounded-lg bg-surface-panel p-2">{p.pick.map((w) => <button key={w} type="button" data-press={w} onClick={(e) => { e.stopPropagation(); setAsks(false); run(picked(p.does, w), id); toast(p.say); }} className={cx(press, 'h-9 px-3 text-13')}>{w}</button>)}</span>;
  return <button type="button" data-press={p.label} disabled={p.off || rests} onClick={(e) => { e.stopPropagation(); if (p.pick) { setAsks(true); return; } run(p.does, id); toast(p.say); }} className={look}>{p.label}</button>;
}
export function Rows({ part, box, card }: { part: Part; card?: string; /** A box of its own: what's pressed in a line is answered in that line. */ box?: boolean }) {
  const place = useTalk((t) => (box && t.box === part.head && t.place && !part.rows.some((r) => r.id === t.place) ? t.place : undefined));
  return (
    <>
      <h4 className="px-4 pb-1 pt-3 text-13 font-semibold text-ink-gray">{part.head}</h4>
      <ul className="px-2">
        {place && <li className="rounded-lg bg-good-soft px-2 py-1.5 empty:hidden"><Talk place={place} /></li>}
        {part.rows.map((r, i) => <One key={r.id ?? i} r={r} box={box} card={card} />)}
        {!part.rows.length && <li className="px-2 py-1.5 text-13 text-ink-subtle">{part.none ?? 'Nothing.'}</li>}
      </ul>
    </>
  );
}
function One({ r, box, card }: { r: Part['rows'][number]; box?: boolean; card?: string }) {
  const c = useStore((s) => (r.who ? s.contacts.find((x) => x.id === r.who) : undefined)), a = useAsked(r.who ? String(r.who) : undefined, card), runs = !!a && !a.over, can = runs && (a.kind === 'yes' || a.kind === 'maybe');
  return (
    <li data-id={r.id} data-talk={box ? r.id : undefined} className={cx('flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-lg px-2 py-1.5 transition-colors', r.bad && 'bg-bad-soft', can && 'bg-good-soft')}>
      {r.who ? <Avatar name={c ? `${c.firstName} ${c.lastName}`.trim() : ''} size="sm" /> : r.done !== undefined && <span className={cx('grid h-5 w-5 shrink-0 place-items-center rounded-full border', r.done ? 'border-good bg-good text-white' : 'border-line-strong')}>{r.done && <Check className="h-3 w-3" />}</span>}
      <span className="min-w-0 flex-1 basis-32"><span className="block break-words text-sm font-medium text-ink">{r.title}</span>{runs ? <Now words={a.words} writes={a.writes} /> : r.under && <span className={cx('block text-xs', r.bad ? 'text-bad' : 'text-ink-gray')}>{r.under}</span>}</span>
      {r.tag && !runs && <Label tag={r.tag} />}{can && !a.every ? <Take id={String(r.who)} /> : !runs && r.press?.map((p) => <Button key={p.label} p={p} small id={r.id} />)}
      {box && r.id && <Talk place={r.id} className="pb-1.5 pl-9 pt-0.5" />}
    </li>
  );
}
