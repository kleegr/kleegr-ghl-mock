/** What all pages of Commerce are made of, in the sizes of the real one. */
import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { ArrowDown, ArrowDownToLine, ArrowRight, ArrowUp, Calendar, Check, ChevronDown, ChevronRight, EllipsisVertical, ListFilter, Search, type LucideIcon } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Avatar, Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { saveTable } from '@/utils/saveFile';
import { fieldDay, type State, type Tone } from '../lib/words';

/** "$7,850.00": the cents can stay away where only the number counts (a piece on the canvas hides them). */
export const Cents = ({ words }: { words: string }) => (/\.00$/.test(words) ? <>{words.slice(0, -3)}<span data-cents>.00</span></> : <>{words}</>);
export function PageTop({ title, more, line, children }: { title: string; more?: string; line: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4" data-tour="payments.tabs">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold leading-8 text-ink">{title}{more && <span className="ml-2 text-sm font-normal text-ink-gray">{more}</span>}</h1>
        <p className="mt-1 text-sm text-ink-muted">{line}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

/** "2 Invoice(s) in Draft" and the sum. A press shows only those. */
export function SumCard({ id, label, value, on, onPress }: { id?: string; label: string; value: string; on?: boolean; onPress?: () => void }) {
  const inside = (<><p className="truncate text-sm font-medium text-ink-gray">{label}</p><p className={cx('mt-2 truncate font-semibold tracking-tight text-ink', value.length > 13 ? 'text-2xl leading-10 max-[480px]:text-lg' : value.length > 10 ? 'text-2xl leading-10 max-[480px]:text-lg xl:text-[28px] 2xl:text-4xl' : 'text-[28px] leading-10 max-[480px]:text-xl 2xl:text-4xl')}>{value}</p></>);
  const box = 'block w-full rounded-lg border p-5 text-left shadow-card max-[480px]:p-4 2xl:p-6';
  return onPress
    ? <button type="button" data-id={id} aria-pressed={!!on} onClick={onPress} className={cx(box, 'transition-colors', on ? 'border-[#2970ff] bg-[#f5f8ff]' : 'border-line bg-surface hover:border-line-strong')}>{inside}</button>
    : <div className={cx(box, 'border-line bg-surface')}>{inside}</div>;
}

const TONE: Record<Tone, string> = { gray: 'border-line-strong bg-surface-sunken text-ink-strong', blue: 'border-brand-line bg-brand-soft text-brand-link', green: 'border-[#abefc6] bg-good-soft text-good', orange: 'border-[#fedf89] bg-warn-soft text-warn', red: 'border-[#fecdca] bg-bad-soft text-bad' };
export const Pill = ({ state }: { state: State }) => <span className={cx('inline-flex h-6 items-center whitespace-nowrap rounded-full border px-2 text-xs font-medium', TONE[state.tone])}>{state.text}</span>;

/** `bare`: the table's gray head is the first thing in it, so it takes the round corners. */
export const TableCard = ({ children, bare, ...rest }: { children: ReactNode; bare?: boolean; [data: `data-${string}`]: string | undefined | boolean }) => <div className={cx('rounded-lg border border-line bg-surface shadow-card', bare && '[&_th:first-child]:rounded-tl-lg [&_th:last-child]:rounded-tr-lg')} {...rest}>{children}</div>;
export const Bar = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-center gap-3 p-4">{children}</div>;
/** Slides sideways only where it's really narrow: a menu of a row has to stand over the edge. */
export const Table = ({ children }: { children: ReactNode }) => <div className="overflow-x-auto md:overflow-visible"><table className="w-full min-w-[520px] border-collapse text-sm md:min-w-0">{children}</table></div>;
export const Nothing = ({ cols, title, line }: { cols: number; title: string; line?: string }) => (
  <tr><td colSpan={cols} className="px-4 py-14 text-center"><span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand"><Search size={20} /></span><p className="text-base font-semibold text-ink">{title}</p>{line && <p className="mt-1 text-sm text-ink-gray">{line}</p>}</td></tr>
);
export const CELL = 'px-3 align-middle xl:px-4';
export const ROW = 'h-[73px] cursor-pointer border-t border-line hover:bg-surface-sunken';
/** Orders, coupons and gift cards have lower rows than the invoices. */
export const LOW = 'h-[66px] cursor-pointer border-t border-line hover:bg-surface-sunken';

export interface Sort { key: string; down: boolean }
export function Th({ children, by, sort, onSort, className }: { children?: ReactNode; by?: string; sort?: Sort; onSort?: (s: Sort) => void; className?: string }) {
  const on = by && sort?.key === by;
  return (
    <th className={cx('h-[43px] whitespace-nowrap bg-surface-sunken px-3 text-left xl:px-4 text-xs font-medium text-ink-gray', className)} aria-sort={on ? (sort.down ? 'descending' : 'ascending') : undefined}>
      {by && onSort ? <button type="button" onClick={() => onSort({ key: by, down: on ? !sort.down : true })} className="inline-flex items-center gap-1 hover:text-ink">{children}{on && (sort.down ? <ArrowDown size={13} /> : <ArrowUp size={13} />)}</button> : children}
    </th>
  );
}

/** Without a sign of its own it's a bill, torn off at the foot. */
export const RoundIcon = ({ icon: Icon }: { icon?: ComponentType<{ size?: number; strokeWidth?: number }> }) => <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f2f4f7] text-ink-muted">{Icon ? <Icon size={18} strokeWidth={1.7} /> : <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden><path d="M4 5.2A2.2 2.2 0 0 1 6.2 3h7.6A2.2 2.2 0 0 1 16 5.2V17l-2-1.4L12 17l-2-1.4L8 17l-2-1.4L4 17Z" /></svg>}</span>;
export const Person = ({ name }: { name: string }) => <span className="flex min-w-0 items-center gap-2.5"><Avatar name={name} size="sm" className="!h-[28px] !w-[28px] xl:!h-[34px] xl:!w-[34px]" /><span className="truncate text-ink-muted">{name}</span></span>;

export interface MenuItem { label: string; icon?: LucideIcon; onPress: () => void; bad?: boolean; off?: boolean }
/** The three dots of a row. `up` for the last rows, so nothing falls off the page. */
export function Dots({ items, up, label = 'More' }: { items: (MenuItem | false | undefined)[]; up?: boolean; label?: string }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }, key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', key); };
  }, [open]);
  return (
    <div ref={box} className="relative inline-block" onClick={(e) => e.stopPropagation()}>
      <button type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="grid h-9 w-9 place-items-center rounded-md text-ink-muted hover:bg-line"><EllipsisVertical size={18} /></button>
      {open && (
        <div role="menu" className={cx('animate-in absolute right-0 z-30 w-56 rounded-lg border border-line bg-surface p-1 text-left shadow-pop', up ? 'bottom-full mb-1' : 'top-full mt-1')}>
          {items.filter((x): x is MenuItem => !!x && !x.off).map((x) => (
            <button key={x.label} type="button" role="menuitem" onClick={() => { setOpen(false); x.onPress(); }} className={cx('flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm hover:bg-surface-sunken', x.bad ? 'text-bad' : 'text-ink-strong')}>
              {x.icon && <x.icon size={16} strokeWidth={1.7} className={x.bad ? undefined : 'text-ink-gray'} />}{x.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export const Find = ({ value, onChange, label = 'Search' }: { value: string; onChange: (v: string) => void; label?: string }) => (
  <label className="relative block w-full sm:w-[320px]"><span className="sr-only">{label}</span><Search size={16} className="pointer-events-none absolute left-3 top-3 text-ink-gray" /><input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Search" className="h-10 w-full rounded-lg border border-line-strong bg-surface pl-9 pr-3 text-sm text-ink outline-none placeholder:text-ink-gray focus:border-brand focus:ring-2 focus:ring-brand/20" /></label>
);

export interface Span { from: string; to: string }
export const inside = (iso: string, s: Span) => { const k = fieldDay(iso); return (!s.from || k >= s.from) && (!s.to || k <= s.to); };
export function Dates({ value, onChange, low }: { value: Span; onChange: (v: Span) => void; /** As low as the boxes of Reviews and Sites. */ low?: boolean }) {
  return (
    <div className={cx('flex items-center border border-line-strong bg-surface pr-3 focus-within:border-brand', low ? 'h-9 w-[290px] rounded-md' : 'h-10 w-full rounded-lg sm:w-[340px] xl:w-[408px]')} data-tour="payments.dates">
      <Day label="Start Date" value={value.from} max={value.to} onChange={(from) => onChange({ ...value, from })} />
      <ArrowRight size={16} className="shrink-0 text-ink-subtle" />
      <Day label="End Date" value={value.to} min={value.from} onChange={(to) => onChange({ ...value, to })} />
      <Calendar size={16} className="shrink-0 text-ink-subtle" />
    </div>
  );
}
/** Says "Start Date" until somebody presses it, then it's the browser's own day field. */
function Day({ label, value, min, max, onChange }: { label: string; value: string; min?: string; max?: string; onChange: (v: string) => void }) {
  const [on, setOn] = useState(false), box = useRef<HTMLInputElement>(null);
  useEffect(() => { if (on && !value) try { box.current?.showPicker(); } catch { /* typing works too */ } }, [on, value]);
  return <input ref={box} type={on || value ? 'date' : 'text'} aria-label={label} placeholder={label} value={value} min={min || undefined} max={max || undefined} onFocus={() => setOn(true)} onBlur={() => setOn(false)} onChange={(e) => onChange(e.target.value)} className="h-full min-w-0 flex-1 bg-transparent px-2 text-center text-sm text-ink-muted outline-none placeholder:text-ink-gray [&::-webkit-calendar-picker-indicator]:hidden" />;
}

/** The "Filters" button with its own small window under it. */
export function Filters({ count, onClear, children }: { count: number; onClear: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', away); return () => document.removeEventListener('mousedown', away); }, [open]);
  return (
    <div ref={box} className="relative" data-tour="payments.filters">
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={cx('inline-flex h-11 items-center gap-2 rounded-lg border px-[15px] text-sm font-semibold shadow-xs', count ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')}><ListFilter size={17} />Filters{count > 0 && ` (${count})`}</button>
      {open && (
        <div role="dialog" aria-label="Filters" className="animate-in absolute right-0 top-full z-30 mt-1.5 w-[270px] rounded-lg border border-line bg-surface shadow-pop">
          <div className="flex h-12 items-center gap-4 border-b border-line px-4 text-sm font-semibold"><span className="flex-1 text-base text-ink">Filters</span><button type="button" disabled={!count} onClick={onClear} className="text-ink-muted hover:text-ink disabled:opacity-40">Clear</button><button type="button" onClick={() => setOpen(false)} className="text-brand-link hover:text-brand">Apply</button></div>
          <div className="py-1.5">{children}</div>
        </div>
      )}
    </div>
  );
}
/** The list as a table file, behind the Filters. */
export const SaveList = ({ name, rows }: { name: string; rows: () => string[][] }) => <button type="button" aria-label={`Download the ${name}`} title="Download as CSV" onClick={() => { const l = rows(), file = name.replace(/ /g, '-'); saveTable(file, l); useStore.getState().pushToast({ title: `Saved as ${file}.csv`, description: `${l.length - 1} lines`, variant: 'success' }); }} className="grid h-10 w-[52px] shrink-0 place-items-center rounded-lg border border-line-strong bg-surface text-ink-strong shadow-xs hover:bg-surface-sunken"><ArrowDownToLine size={17} /></button>;
/** One group of the Filters: it folds open to one field, "All", and that one to its list. */
export function Ticks<T extends string>({ title, options, value, onChange }: { title: string; options: { id: T; label: string }[]; value: T[]; onChange: (v: T[]) => void }) {
  const [open, setOpen] = useState(value.length > 0), [list, setList] = useState(false), said = value.length ? options.filter((o) => value.includes(o.id)).map((o) => o.label).join(', ') : 'All';
  return (
    <fieldset>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-10 w-full items-center gap-2 px-4 text-left text-sm font-medium text-ink-strong hover:bg-surface-sunken"><ChevronRight size={15} className={cx('shrink-0 text-ink-gray transition-transform', open && 'rotate-90')} /><span className="min-w-0 truncate">{title}{value.length > 0 && <span className="font-normal text-ink-gray"> ({value.length})</span>}</span></button>
      {open && <div className="px-4 pb-3 pt-1">
        <button type="button" aria-label={title} aria-haspopup="listbox" aria-expanded={list} onClick={() => setList(!list)} className={cx('flex h-9 w-full items-center gap-2 rounded border bg-surface px-3 text-left text-sm', list ? 'border-brand' : 'border-line-strong', value.length ? 'text-ink' : 'text-ink-gray')}><span className="min-w-0 flex-1 truncate">{said}</span><ChevronDown size={15} className="shrink-0 text-ink-gray" /></button>
        {list && <div role="listbox" aria-label={title} className="mt-1 max-h-[220px] overflow-y-auto rounded border border-line bg-surface py-1 shadow-xs">{options.map((o) => { const on = value.includes(o.id); return <button key={o.id} type="button" role="option" aria-selected={on} onClick={() => onChange(on ? value.filter((x) => x !== o.id) : [...value, o.id])} className={cx('flex h-9 w-full items-center gap-2 px-3 text-left text-sm hover:bg-surface-sunken', on ? 'font-medium text-brand-link' : 'text-ink-strong')}><span className="min-w-0 flex-1 truncate">{o.label}</span>{on && <Check size={15} className="shrink-0" />}</button>; })}</div>}
      </div>}
    </fieldset>);
}

/** Ten rows at a time, and the foot under them. */
/** `show`: the row that has to be in view when the list opens. */
export function usePages<T extends { id: string }>(rows: T[], show?: string) {
  const [page, setPage] = useState(() => Math.floor(Math.max(0, rows.findIndex((r) => r.id === show)) / 10) + 1), [size, setSize] = useState(10), last = Math.max(1, Math.ceil(rows.length / size)), at = Math.min(page, last);
  const shown = useMemo(() => rows.slice((at - 1) * size, at * size), [rows, at, size]);
  const box = 'h-8 min-w-8 rounded-md border px-2.5 text-sm font-medium disabled:opacity-45', first = Math.max(1, Math.min(at - 2, last - 4));
  const foot = rows.length > 0 && (
    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-4 py-3.5" data-tour="payments.pages">
      <span className="mr-auto text-sm text-ink-muted">Showing {(at - 1) * size + 1} to {Math.min(at * size, rows.length)} of {rows.length}</span>
      <button type="button" disabled={at === 1} onClick={() => setPage(at - 1)} className={cx(box, 'border-line-strong text-ink-strong')}>Previous</button>
      {Array.from({ length: Math.min(5, last) }, (_, i) => first + i).map((n) => <button key={n} type="button" aria-current={n === at ? 'page' : undefined} onClick={() => setPage(n)} className={cx(box, n === at ? 'border-[#2970ff] text-brand-link' : 'border-line text-ink-muted hover:border-line-strong')}>{n}</button>)}
      <button type="button" disabled={at === last} onClick={() => setPage(at + 1)} className={cx(box, 'border-line-strong text-ink-strong')}>Next</button>
      <label className="ml-1"><span className="sr-only">Rows on a page</span><select value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(1); }} className="h-8 rounded-md border border-line-strong bg-surface px-2 text-sm text-ink-strong">{[10, 25, 50].map((n) => <option key={n} value={n}>{n} / page</option>)}</select></label>
    </div>
  );
  return { shown, foot, toFirst: () => setPage(1) };
}

/** The question before something goes away for good. */
export function Sure({ title, children, yes = 'Delete', onYes, onNo }: { title: string; children: ReactNode; yes?: string; onYes: () => void; onNo: () => void }) {
  return <Modal open onClose={onNo} title={title} size="sm" footer={<><Button variant="secondary" size="lg" onClick={onNo}>Cancel</Button><Button variant="danger" size="lg" data-tour="payments.sure" onClick={onYes}>{yes}</Button></>}><div className="text-sm text-ink-muted">{children}</div></Modal>;
}

export const Label = ({ text, must, children, className, hint }: { text: string; must?: boolean; children: ReactNode; className?: string; hint?: string }) => (
  <label className={cx('block', className)}><span className="mb-1.5 block text-sm font-medium text-ink">{text}{must && <span className="text-bad"> *</span>}</span>{children}{hint && <span className="mt-1 block text-xs text-ink-gray">{hint}</span>}</label>
);
export const FIELD = 'h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink outline-none placeholder:text-ink-gray focus:border-brand focus:ring-2 focus:ring-brand/20';
export const AREA = 'w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm leading-6 text-ink outline-none placeholder:text-ink-gray focus:border-brand focus:ring-2 focus:ring-brand/20';
export const Box = ({ title, right, children, className, off }: { title?: string; right?: ReactNode; children: ReactNode; className?: string; /** the coupons: his small Kleegr leaves them out (agents/small.css) */ off?: boolean }) => (
  <section data-off={off || undefined} className={cx('rounded-xl border border-line bg-surface p-5 shadow-card', className)}>{title && <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-base font-semibold text-ink">{title}</h2>{right}</div>}{children}</section>
);
/** Two or three choices joined together, the chosen one light blue. */
export function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string; icon?: LucideIcon }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onChange(o.id)} className={cx('inline-flex h-10 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium', o.id === value ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')}>{o.icon && <o.icon size={16} strokeWidth={1.8} />}{o.label}</button>)}
    </div>
  );
}
/** On or off, with its words beside it as the real one has them. */
export function Toggle({ label, on, onChange, tour, children }: { label: string; on: boolean; onChange: (on: boolean) => void; tour?: string; /** A line under it. */ children?: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <button type="button" role="switch" aria-checked={on} aria-label={label} data-tour={tour} onClick={() => onChange(!on)} className={cx('relative h-6 w-11 shrink-0 rounded-full transition-colors', on ? 'bg-brand' : 'bg-line-strong')}><span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-all', on ? 'left-[22px]' : 'left-0.5')} /></button>
      <span className="min-w-0"><button type="button" tabIndex={-1} aria-hidden onClick={() => onChange(!on)} className="text-left text-sm leading-6 text-ink-muted">{label}</button>{children && <span className="block text-13 text-ink-gray">{children}</span>}</span>
    </div>
  );
}
/** All | Active | Scheduled: buttons joined to one, the chosen one gray. */
export function Joined<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return <div role="tablist" aria-label={label} className="inline-flex h-11 overflow-hidden rounded-lg border border-line-strong shadow-xs">{options.map((o, i) => <button key={o.id} type="button" role="tab" aria-selected={o.id === value} onClick={() => onChange(o.id)} className={cx('px-4 text-sm font-semibold text-ink-strong', i > 0 && 'border-l border-line-strong', o.id === value ? 'bg-[#f2f4f7]' : 'bg-surface hover:bg-surface-sunken')}>{o.label}</button>)}</div>;
}
