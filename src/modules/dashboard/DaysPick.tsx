/** "Last 30 days": two months beside each other, and at the right the ready ranges, from, to, and what it's compared with. Nothing changes before "Apply". */
import { useState } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cx } from '@/utils';
import { SelectField } from '@/components/ui/SelectField';
import { Popover } from './Popover';
import { DATE_RANGES, before, daysLabel, rangeOf, yearBefore, type DateRangeId, type Days } from './dashboardData';

export type Compare = 'no' | 'before' | 'year';
export const comparedWith = (d: Days, c: Compare): Days | null => (c === 'before' ? before(d) : c === 'year' ? yearBefore(d) : null);

const midnight = (t: number) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
/** The first and the last day that are blue. */
const ends = (d: Days): [number, number] => { const { since, until } = rangeOf(d), today = midnight(Date.now()); return [since ?? today - 730 * 864e5, until === null ? today : midnight(until - 1)]; };
const field = (t: number) => new Date(t).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });

function Month({ year, month, from, to, onPick, back, on }: { year: number; month: number; from: number; to: number; onPick: (t: number) => void; back?: () => void; on?: () => void }) {
  const first = new Date(year, month, 1), lead = first.getDay(), n = new Date(year, month + 1, 0).getDate(), today = midnight(Date.now()), sign = 'grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken';
  return (
    <div className="w-[238px]">
      <p className="mb-2 flex h-7 items-center justify-between text-sm font-semibold text-ink">{back ? <button type="button" aria-label="A month back" onClick={back} className={sign}><ChevronLeft size={16} /></button> : <span className="w-7" />}{first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}{on ? <button type="button" aria-label="A month ahead" onClick={on} className={sign}><ChevronRight size={16} /></button> : <span className="w-7" />}</p>
      <div className="grid grid-cols-7 text-center text-xs font-medium text-ink-gray">{['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <span key={d} className="leading-8">{d}</span>)}</div>
      <div className="grid grid-cols-7">{Array.from({ length: lead }, (_, i) => <span key={`x${i}`} />)}{Array.from({ length: n }, (_, i) => { const t = new Date(year, month, i + 1).getTime(), end = t === from || t === to; return (
        <button key={t} type="button" aria-label={new Date(t).toDateString()} aria-pressed={end} onClick={() => onPick(t)} className={cx('my-px h-8 text-13 tabular-nums', t > from && t < to && 'bg-brand-soft', t === from && to > from && 'rounded-l-full bg-brand-soft', t === to && to > from && 'rounded-r-full bg-brand-soft')}><span className={cx('mx-auto grid h-8 w-8 place-items-center rounded-full', end ? 'bg-brand font-semibold text-white' : t === today ? 'font-semibold text-brand' : 'text-ink-strong hover:bg-surface-behind')}>{i + 1}</span></button>); })}</div>
    </div>);
}

export function DaysPick({ value, compare, onChange, className }: { value: Days; compare: Compare; onChange: (d: Days, c: Compare) => void; className: string }) {
  const [open, setOpen] = useState(false), [d, setD] = useState(value), [c, setC] = useState(compare), [half, setHalf] = useState<number | null>(null), [from, to] = half === null ? ends(d) : [half, half];
  const [at, setAt] = useState(() => { const x = new Date(ends(value)[1]); return new Date(x.getFullYear(), x.getMonth() - 1, 1); });
  const show = (x: Days) => { setD(x); setHalf(null); const e = new Date(ends(x)[1]); setAt(new Date(e.getFullYear(), e.getMonth() - 1, 1)); };
  const turn = (n: number) => () => setAt(new Date(at.getFullYear(), at.getMonth() + n, 1)), next = new Date(at.getFullYear(), at.getMonth() + 1, 1);
  const pick = (t: number) => { if (half === null) { setHalf(t); setD({ id: 'custom', from: t, to: t }); } else { setD({ id: 'custom', from: Math.min(half, t), to: Math.max(half, t) }); setHalf(null); } };
  const label = 'mb-1 block text-13 font-medium text-ink-strong', box = 'flex h-9 w-full items-center justify-between rounded border border-line-strong px-2.5 text-sm text-ink';
  return (
    <Popover open={open} setOpen={setOpen} width="w-[780px] max-w-[calc(100vw-32px)]" trigger={<button type="button" onClick={() => { show(value); setC(compare); setOpen(!open); }} aria-expanded={open} aria-label="Which days" className={className}><CalendarDays size={17} />{daysLabel(value)}<ChevronDown size={18} /></button>}>
      <div role="dialog" aria-label="Which days" className="flex">
        <div className="flex gap-5 border-r border-line p-4"><Month year={at.getFullYear()} month={at.getMonth()} from={from} to={to} onPick={pick} back={turn(-1)} /><Month year={next.getFullYear()} month={next.getMonth()} from={from} to={to} onPick={pick} on={turn(1)} /></div>
        <div className="flex min-w-0 flex-1 flex-col p-4">
          <label className={label}>Select date range</label><SelectField tall label="Select date range" className="w-full" value={d.id} options={DATE_RANGES.map((r) => ({ value: r.id, label: r.label }))} onChange={(id: DateRangeId) => show(id === 'custom' ? { id, from, to } : { id })} />
          <div className="mt-3 grid grid-cols-2 gap-2"><div><span className={label}>From</span><span className={box}>{d.id === 'all' && half === null ? 'The start' : field(from)}</span></div><div><span className={label}>To</span><span className={box}>{field(to)}</span></div></div>
          <label className={cx(label, 'mt-3')}>Comparison date range</label><SelectField tall label="Comparison date range" className="w-full" value={c} options={[{ value: 'no', label: 'No comparison' }, { value: 'before', label: 'Previous period' }, { value: 'year', label: 'Previous year' }]} onChange={setC} />
          <div className="mt-auto flex justify-end gap-2 pt-4"><button type="button" onClick={() => setOpen(false)} className="h-9 rounded-lg border border-line-strong px-3.5 text-sm font-semibold text-ink-strong hover:bg-surface-sunken">Cancel</button><button type="button" onClick={() => { onChange(d, c); setOpen(false); }} className="h-9 rounded-lg bg-brand px-3.5 text-sm font-semibold text-brand-fg hover:opacity-90">Apply</button></div>
        </div>
      </div>
    </Popover>);
}
