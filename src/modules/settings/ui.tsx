/** What the Settings pages share: the head, a table with its foot, a switch, tabs, a card. Sizes from the real pages. */
import { useEffect, useState, type ReactNode } from 'react';
import { ChevronDown, Copy, Info, Search, X, type LucideIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { Popover } from '@/modules/dashboard/Popover';

export function Head({ title, line, big, tall, children }: { title: string; line?: string; /** Business Profile's own, larger and lighter. */ big?: boolean; /** Large and strong. */ tall?: boolean; children?: ReactNode }) {
  return (
    <header className={cx('flex flex-wrap items-start justify-between gap-3', big && 'pb-5 pt-7')}>
      <div className="min-w-0"><h1 className={big ? 'text-[30px] font-medium leading-[38px] text-black' : tall ? 'text-[30px] font-semibold leading-[38px] text-ink' : 'text-2xl font-semibold leading-8 text-ink'}>{title}</h1>{line && <p className={cx('text-ink-muted', big ? 'text-base' : 'mt-2 text-sm')}>{line}</p>}</div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </header>
  );
}
/** The sheet every page stands on. */
export const Sheet = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx('min-h-full min-w-0 bg-surface px-6 pb-10 pt-6', className)}>{children}</div>;

export function Tabs<T extends string>({ tabs, on, onPick, label }: { tabs: [T, string][]; on: T; onPick: (t: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="no-bar mt-4 flex gap-6 overflow-x-auto overflow-y-hidden border-b border-line">
      {tabs.map(([id, name]) => <button key={id} role="tab" aria-selected={on === id} onClick={() => onPick(id)} className={cx('-mb-px h-10 shrink-0 border-b-2 text-sm font-medium', on === id ? 'border-brand text-brand-link' : 'border-transparent text-ink-muted hover:text-ink')}>{name}</button>)}
    </div>
  );
}

export function Card({ title, right, foot, children, className, tour, label }: { title?: ReactNode; right?: ReactNode; foot?: ReactNode; children: ReactNode; className?: string; tour?: string; label?: string }) {
  return (
    <section data-tour={tour} aria-label={label ?? (typeof title === 'string' ? title : undefined)} className={cx('rounded-lg border border-line bg-surface shadow-card', className)}>
      {title && <header className="flex min-h-[60px] flex-wrap items-center justify-between gap-2 border-b border-line px-6 py-3"><h2 className="text-base font-medium text-ink">{title}</h2>{right}</header>}
      <div className="px-6 py-5">{children}</div>
      {foot && <footer className="flex justify-end border-t border-line px-6 py-4">{foot}</footer>}
    </section>
  );
}
export function Line({ label, hint, need, wide, children }: { label: string; hint?: string; need?: boolean; wide?: boolean; children: ReactNode }) {
  return <label className={cx('block text-sm font-medium text-ink-strong', wide && 'sm:col-span-2')}>{label}{need && <span className="text-bad"> *</span>}<span className="mt-1.5 block font-normal">{children}</span>{hint && <span className="mt-1 block text-xs font-normal text-ink-gray">{hint}</span>}</label>;
}
export const BOX = 'field !h-10 !rounded-lg !px-3';
export function Choose({ value, options, onChange, label, className }: { value: string; options: (string | [string, string])[]; onChange: (v: string) => void; label: string; className?: string }) {
  return <span className={cx('relative flex items-center', className)}><select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={cx(BOX, 'cursor-pointer appearance-none truncate !pr-9')}>{options.map((o) => { const [v, n] = typeof o === 'string' ? [o, o] : o; return <option key={v} value={v}>{n}</option>; })}</select><ChevronDown size={15} className="pointer-events-none absolute right-3 text-ink-gray" /></span>;
}
export function Switch({ on, onFlip, label }: { on: boolean; onFlip: () => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onFlip} className={cx('relative h-5 w-9 shrink-0 rounded-full transition-colors', on ? 'bg-brand' : 'bg-line-strong')}><span className={cx('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-[left]', on ? 'left-[18px]' : 'left-0.5')} /></button>;
}
/** A line with a switch behind it. */
export function Flip({ on, onFlip, label, line, id }: { on: boolean; onFlip: () => void; label: string; line?: string; id?: string }) {
  return <div data-id={id} className="flex items-start gap-3 border-b border-line py-3.5 last:border-0"><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">{label}</span>{line && <span className="mt-0.5 block text-13 text-ink-gray">{line}</span>}</span><Switch on={on} onFlip={onFlip} label={label} /></div>;
}
export function Tick({ on, onFlip, children }: { on: boolean; onFlip: () => void; children: ReactNode }) {
  return <label className="flex cursor-pointer items-start gap-2.5 py-1.5 text-sm text-ink-strong"><input type="checkbox" className="tick mt-0.5" checked={on} onChange={onFlip} /><span>{children}</span></label>;
}
export const Note = ({ children }: { children: ReactNode }) => <p className="flex items-start gap-2 rounded-lg border border-brand-line bg-brand-soft px-3 py-2.5 text-sm text-brand-link"><Info size={16} className="mt-0.5 shrink-0" /><span>{children}</span></p>;

export function Find({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return <label className={cx('flex h-9 w-56 items-center gap-2 rounded border border-line-strong bg-surface px-2.5 text-ink-gray focus-within:border-brand', className)}><Search size={15} className="shrink-0" /><input value={value} onChange={(e) => onChange(e.target.value)} aria-label={placeholder} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label>;
}
/** "User role: All ⌄ ×" */
export function Sieve({ label, value, options, onPick }: { label: string; value: string; options: [string, string][]; onPick: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} setOpen={setOpen} align="left" width="w-48" trigger={(
      <span className="inline-flex h-7 items-center gap-1 rounded-full border border-line-strong bg-surface pl-3 pr-1.5 text-13 text-ink-strong">
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex items-center gap-1.5">{label}<b className="rounded bg-surface-behind px-1.5 py-0.5 font-medium text-ink">{options.find((o) => o[0] === value)?.[1] ?? 'All'}</b><ChevronDown size={13} /></button>
        {value && <button onClick={() => onPick('')} aria-label={`Clear ${label}`} className="grid h-5 w-5 place-items-center rounded-full text-ink-gray hover:bg-surface-behind"><X size={12} /></button>}
      </span>
    )}>
      <div className="max-h-72 overflow-y-auto py-1">{[['', 'All'] as [string, string], ...options].map(([v, n]) => <button key={v} onClick={() => { onPick(v); setOpen(false); }} className={cx('flex h-9 w-full items-center px-3 text-left text-sm hover:bg-surface-sunken', v === value ? 'font-medium text-brand-link' : 'text-ink-strong')}>{n}</button>)}</div>
    </Popover>
  );
}

export interface Col { name: string; width?: string; right?: boolean; /** Its sign, before the name. */ icon?: LucideIcon; /** No name on it, like over the three dots. */ blank?: boolean }
export const TD = 'border-b border-r border-line px-4 align-middle last:border-r-0';
/** A table in the shape of the real ones, twenty lines a page. */
export function Grid<T extends { id: string }>({ cols, rows, draw, empty, high = 52, foot = 'Rows per page', tour, onOpen, bulk }: { /** With tick boxes: what a press does with the ones he ticked. */ bulk?: [words: string, does: (ids: string[]) => void]; cols: Col[]; rows: T[]; draw: (row: T) => ReactNode[]; empty: string; high?: number; foot?: string; tour?: string; onOpen?: (row: T) => void }) {
  const [page, setPage] = useState(1), [size, setSize] = useState(20), pages = Math.max(1, Math.ceil(rows.length / size)), at = Math.min(page, pages), shown = rows.slice((at - 1) * size, at * size);
  const [chosen, setChosen] = useState<string[]>([]), on = chosen.filter((id) => rows.some((r) => r.id === id));
  useEffect(() => setPage(1), [rows.length]);
  const step = 'h-8 rounded border border-line px-2.5 text-13 font-medium text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle disabled:hover:bg-transparent';
  return (
    <div data-tour={tour}>
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[720px] border-separate border-spacing-0 text-left text-sm text-ink-strong">
          <thead className="bg-surface-sunken"><tr>{bulk && <th className={cx(TD, 'h-[42px] w-[30px] !px-2.5')}><input type="checkbox" className="tick" aria-label="Choose all" checked={shown.length > 0 && shown.every((r) => on.includes(r.id))} onChange={(e) => setChosen(e.target.checked ? shown.map((r) => r.id) : [])} /></th>}{cols.map((c) => <th key={c.name} scope="col" style={{ width: c.width }} className={cx(TD, 'h-[42px] whitespace-nowrap font-semibold text-ink', c.right && 'text-center')}>{c.icon ? <span className="inline-flex items-center gap-1.5 font-medium"><c.icon size={15} strokeWidth={1.8} />{c.name}</span> : c.blank ? <span className="sr-only">{c.name}</span> : c.name}</th>)}</tr></thead>
          <tbody>{shown.map((r) => <tr key={r.id} data-id={r.id} onClick={onOpen && (() => onOpen(r))} className={cx('hover:bg-surface-sunken [&:last-child>td]:border-b-0', onOpen && 'cursor-pointer')}>{bulk && <td className={cx(TD, '!px-2.5')} onClick={(e) => e.stopPropagation()}><input type="checkbox" className="tick" aria-label="Choose this one" checked={on.includes(r.id)} onChange={() => setChosen(on.includes(r.id) ? on.filter((x) => x !== r.id) : [...on, r.id])} /></td>}{draw(r).map((cell, i) => <td key={cols[i].name} style={{ height: high }} className={cx(TD, 'max-w-[320px]', cols[i].right && 'text-center')}>{cell}</td>)}</tr>)}</tbody>
        </table>
        {rows.length === 0 && <p className="py-14 text-center text-sm text-ink-gray">{empty}</p>}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-end gap-2.5 text-13 text-ink-strong">
        {bulk && on.length > 0 && <button onClick={() => { bulk[1](on); setChosen([]); }} className="mr-auto h-8 rounded border border-line-strong px-3 text-13 font-medium text-bad hover:bg-surface-sunken">{bulk[0]} {on.length}</button>}
        <span>{foot}</span><select aria-label={foot} value={size} onChange={(e) => setSize(Number(e.target.value))} className="h-8 rounded border border-line-strong bg-surface px-1.5 text-sm">{[10, 20, 50].map((n) => <option key={n}>{n}</option>)}</select>
        <span>{rows.length ? `${(at - 1) * size + 1} - ${Math.min(at * size, rows.length)} of ${rows.length}` : '0 of 0'}</span>
        <button className={step} disabled={at <= 1} onClick={() => setPage(at - 1)}>Previous</button><span className="grid h-8 min-w-8 place-items-center rounded border border-brand px-2 font-medium text-brand-link">{at}</span><button className={step} disabled={at >= pages} onClick={() => setPage(at + 1)}>Next</button>
      </div>
    </div>
  );
}
export const Sign = ({ label, onPress, children, bad, disabled }: { label: string; onPress: () => void; children: ReactNode; bad?: boolean; disabled?: boolean }) => <button type="button" aria-label={label} title={label} disabled={disabled} onClick={(e) => { e.stopPropagation(); onPress(); }} className={cx('grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-behind disabled:text-ink-subtle disabled:hover:bg-transparent', bad && 'hover:text-bad')}>{children}</button>;
export function CopyIt({ text, label }: { text: string; label: string }) {
  const say = useStore((s) => s.pushToast);
  return <button type="button" aria-label={label} title="Copy" onClick={(e) => { e.stopPropagation(); void navigator.clipboard?.writeText(text).catch(() => {}); say({ title: 'Copied', variant: 'success' }); }} className="shrink-0 text-ink-gray hover:text-ink"><Copy size={14} /></button>;
}
export const key = (group: string, name: string) => `{{${group}.${name.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}}}`;
/** 9:00 AM, 9:30 AM ... */
export const TIMES: [string, string][] = Array.from({ length: 32 }, (_, i) => { const m = 360 + i * 30, h = Math.floor(m / 60); return [String(m), `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`]; });
