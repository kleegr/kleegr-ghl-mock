/** What the deeper reports share: from when to when, a table whose columns he picks, and the same rows as a file. */
import { useState } from 'react';
import { CalendarRange, Columns3, X } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { usePref } from '@/modules/settings/usePref';
import { cx } from '@/utils';
import { dayKey } from '@/data/hours';
import { Drawer, INPUT, type Col } from '../../office/kit';

/** The last so many days, or two dates of his own. Kept, so every report stands on the same days. */
export function useTime() {
  const [days, setDays] = usePref('reports.days', '30'), [from, setFrom] = usePref('reports.from', ''), [to, setTo] = usePref('reports.to', ''), own = days === 'own' && !!from && !!to;
  const n = own ? Math.max(1, Math.round((+new Date(`${to}T12:00`) - +new Date(`${from}T12:00`)) / 864e5) + 1) : Number(days) || 30;
  const bar = <><select data-tour="reporting.dateRange" aria-label="How far back" value={days} onChange={(e) => { const v = e.target.value; if (v === 'own' && !from) { setFrom(dayKey(Date.now() - 29 * 864e5)); setTo(dayKey(Date.now())); } setDays(v); }} className={cx(INPUT, '!w-auto')}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="365">Last 12 months</option><option value="own">Pick the dates</option></select>
    {days === 'own' && <span className="flex items-center gap-1.5 text-sm text-ink-gray"><CalendarRange size={15} /><input type="date" aria-label="Start date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className={cx(INPUT, '!w-[142px]')} />to<input type="date" aria-label="End date" value={to} min={from || undefined} max={dayKey(Date.now())} onChange={(e) => setTo(e.target.value)} className={cx(INPUT, '!w-[142px]')} /></span>}</>;
  /** The two dates in one box, as they stand on every real report. */
  const a = own ? from : dayKey(Date.now() - (n - 1) * 864e5), z = own ? to : dayKey(Date.now()), pick = (f: string, t: string) => { if (!f || !t) return; setFrom(f); setTo(t < f ? f : t); setDays('own'); }, one = 'h-[34px] bg-transparent px-3 text-sm text-ink-strong outline-none';
  const range = <span data-tour="reporting.dateRange" className="flex items-center rounded-md border border-line-strong bg-surface text-ink-gray"><input type="date" aria-label="Start date" value={a} max={z} onChange={(e) => pick(e.target.value, z)} className={one} />→<input type="date" aria-label="End date" value={z} min={a} max={dayKey(Date.now())} onChange={(e) => pick(a, e.target.value)} className={one} /></span>;
  return { n, until: own ? +new Date(`${to}T23:59:59`) : undefined, bar, range };
}
/** A button that's only its drawing. */
export const ICON = 'grid h-9 w-9 place-items-center rounded-md border border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken';
export interface Column<T> extends Col<T> { id: string; /** For the file. */ text: (x: T) => string | number }
/** Which columns stand there: his own, or the usual ones. */
export function useColumns<T>(id: string, all: Column<T>[], usual: string[]) {
  const [kept, keep] = usePref(`reports.columns.${id}`, usual.join(',')), on = kept.split(',').filter(Boolean), cols = on.map((k) => all.find((c) => c.id === k)).filter((c): c is Column<T> => !!c), [open, setOpen] = useState(false);
  const button = <Button variant="secondary" onClick={() => setOpen(true)}><Columns3 size={15} />Columns</Button>, icon = <button type="button" aria-label="Columns" title="Columns" onClick={() => setOpen(true)} className={ICON}><Columns3 size={17} /></button>, put = (k: string) => { const next = on.includes(k) ? on.filter((x) => x !== k) : all.map((c) => c.id).filter((x) => x === k || on.includes(x)); if (next.length) keep(next.join(',')); };
  const layer = open && <Drawer open width={380} onClose={() => setOpen(false)} title="Columns" foot={<><Button variant="secondary" onClick={() => keep(usual.join(','))}>The usual ones</Button><Button onClick={() => setOpen(false)}>Done</Button></>}><div className="space-y-1">{all.map((c) => <label key={c.id} className="flex h-10 cursor-pointer items-center gap-3 rounded-md px-2 text-sm text-ink hover:bg-surface-sunken"><input type="checkbox" checked={on.includes(c.id)} onChange={() => put(c.id)} className="h-4 w-4 accent-[#155eef]" />{c.head}</label>)}</div></Drawer>;
  return { cols: cols.length ? cols : all.filter((c) => usual.includes(c.id)), button, icon, layer };
}
export const asRows = <T,>(l: T[], cols: Column<T>[]) => l.map((x) => Object.fromEntries(cols.map((c) => [c.head, c.text(x)])));
/** One thing he filters by, with its count; a press takes it away again. */
export function Chips<T extends string>({ list, on, set, label }: { list: readonly (readonly [T, string, number?])[]; on: T | ''; set: (v: T | '') => void; label: string }) {
  return <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">{list.map(([k, w, n]) => <button key={k} type="button" aria-pressed={on === k} onClick={() => set(on === k ? '' : k)} className={cx('flex h-8 items-center gap-1.5 rounded-full border px-3 text-13 font-medium', on === k ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong bg-surface text-ink-muted')}>{w}{n !== undefined && <span className="text-ink-subtle">{n}</span>}{on === k && <X size={13} />}</button>)}</div>;
}
