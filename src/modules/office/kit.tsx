/** The small pieces the office pages share: head, table, pill, drawer, menu of three dots. Sizes and colors as in today's Kleegr. */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { out } from '@/canvas/home';
import { Folder as FolderIcon, MoreVertical, Search, X } from 'lucide-react';
import { cx } from '@/utils';
import { useStore } from '@/store/useStore';
import { place } from './Pop';

/** The short word at the corner that something is done. */
export const say = (title: string, description?: string) => useStore.getState().pushToast({ title, description, variant: 'success' });

export function Sheet({ children, gray, tour, className }: { children: ReactNode; gray?: boolean; tour?: string; className?: string }) {
  return <div data-tour={tour} className={cx('min-h-full px-4 py-5 sm:px-6', gray ? 'bg-surface-sunken' : 'bg-surface', className)}>{children}</div>;
}

/** A page. Parts of its own stand in a white row on top, with a blue line, as in Emails and Reviews. Without parts there is no row: the path in the top bar says where one is, and what the page can do stands at the right, above it. */
export function Page({ title, tabs, active, onTab, right, children, tour, plain, gray, big, fill }: { /** What's in it reaches down to the bottom. */ fill?: boolean; gray?: boolean; /** The name of the page as large as in Reviews and Requests. */ big?: boolean; title: string; tabs?: { id: string; label: string; count?: number }[]; active?: string; onTab?: (id: string) => void; right?: ReactNode; children: ReactNode; tour?: string; plain?: boolean }) {
  return (
    <div data-tour={tour} className={cx('flex min-h-full flex-col', tabs || gray ? 'bg-surface-sunken' : 'bg-surface')}>
      {tabs ? (
        <div className="flex min-h-[56px] shrink-0 flex-wrap items-center gap-x-5 gap-y-1 border-b border-line bg-surface px-4">
          <h1 className="py-3 text-15 font-semibold text-ink">{title}</h1>
          <div className="flex flex-1 gap-1 self-stretch overflow-x-auto overflow-y-hidden">{tabs.map((t) => <button key={t.id} type="button" data-id={`tab_${t.id}`} aria-current={active === t.id ? 'page' : undefined} onClick={() => onTab?.(t.id)} className={cx('-mb-px flex min-h-[44px] items-center gap-1.5 whitespace-nowrap border-b-2 px-2.5 text-sm font-medium', active === t.id ? 'border-brand text-brand-link' : 'border-transparent text-ink-muted hover:text-ink')}>{t.label}{!!t.count && <span className="rounded-full bg-brand-soft px-1.5 text-xs text-brand-link">{t.count}</span>}</button>)}</div>
          {right && <div className="flex flex-wrap items-center gap-2 py-2.5">{right}</div>}
        </div>
      ) : right ? <div className="flex flex-wrap items-center gap-2 px-4 pt-5 sm:px-5"><h1 className={cx('mr-auto font-semibold text-ink', big ? 'text-2xl' : 'text-xl')}>{title}</h1>{right}</div> : big ? <h1 className="px-4 pt-5 text-2xl font-semibold text-ink sm:px-5">{title}</h1> : <h1 className="sr-only">{title}</h1>}
      <div className={cx('min-h-0 flex-1', plain ? '' : 'p-4 sm:p-5', fill && 'flex flex-col [&>*]:flex-1')}>{children}</div>
    </div>
  );
}
/** One card of a choice: pressed or not. */
export function Choice({ on, onClick, title, text, children }: { on: boolean; onClick: () => void; title: ReactNode; text?: ReactNode; children?: ReactNode }) {
  return <button type="button" aria-pressed={on} onClick={onClick} className={cx('w-full rounded-lg border p-4 text-left', on ? 'border-brand bg-brand-soft/50 ring-1 ring-brand' : 'border-line-strong bg-surface hover:bg-surface-sunken')}><span className="flex items-center gap-2 text-sm font-semibold text-ink">{title}</span>{text && <span className="mt-1 block text-13 leading-[18px] text-ink-gray">{text}</span>}{children}</button>;
}
export const copy = (words: string, what = 'Copied') => { void navigator.clipboard?.writeText(words).catch(() => undefined); say(what, words.length > 70 ? undefined : words); };

export function Head({ title, sub, children }: { title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-xl font-semibold leading-7 text-ink">{title}</h2>
        {sub && <p className="mt-0.5 text-sm text-ink-gray">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Box({ children, className, title, right, ...rest }: { children: ReactNode; className?: string; title?: ReactNode; right?: ReactNode; [k: `data-${string}`]: string | undefined }) {
  return (
    <section className={cx('rounded-lg border border-line bg-surface shadow-card', className)} {...rest}>
      {title && <header className="flex min-h-[52px] items-center justify-between gap-3 border-b border-line px-4 py-2.5"><h3 className="text-[15px] font-semibold text-ink">{title}</h3>{right}</header>}
      {children}
    </section>
  );
}

const TONE = { gray: 'bg-[#f2f4f7] text-ink-muted', blue: 'bg-brand-soft text-brand-link', green: 'bg-good-soft text-good', orange: 'bg-warn-soft text-warn', red: 'bg-bad-soft text-bad', purple: 'bg-ai-soft text-[#5925dc]' };
export type Tone = keyof typeof TONE;
export function Pill({ tone = 'gray', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={cx('inline-flex h-6 items-center whitespace-nowrap rounded-full px-2 text-13 font-medium', TONE[tone])}>{children}</span>;
}

export interface Col<T> { head: string; cell: (row: T) => ReactNode; right?: boolean; wide?: boolean; hide?: 'sm' | 'md' | 'lg' }
const HIDE = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell' };
export function Table<T extends { id: string }>({ rows, cols, onRow, empty = 'Nothing here yet.', menu, step = 10, top = [], lined, bulk }: { /** Lines between the cells too, low rows, as in Snippets and Trigger Links. */ lined?: boolean; /** A box to tick before every line, and what can be done with all that are ticked. */ bulk?: { label: string; bad?: boolean; run: (rows: T[]) => void }[]; rows: T[]; cols: Col<T>[]; onRow?: (row: T) => void; empty?: ReactNode; menu?: (row: T) => MenuItem[]; step?: number; /** Folders: they stand first, on the first page. */ top?: Folder[] }) {
  const [page, setPage] = useState(0), [size, setSize] = useState(step), pages = Math.max(1, Math.ceil(rows.length / size)), at = Math.min(page, pages - 1), shown = rows.slice(at * size, at * size + size), sizes = Array.from(new Set([step, 10, 20, 50])).sort((a, b) => a - b), move = 'h-8 rounded border border-line bg-surface px-2.5 font-medium text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle disabled:hover:bg-surface', [ticked, setTicked] = useState<string[]>([]), on = rows.filter((r) => ticked.includes(r.id)), all = !!shown.length && shown.every((r) => ticked.includes(r.id)), pad = lined ? 'px-3 py-[7px]' : 'px-4 py-3', TICK = 'h-4 w-4 cursor-pointer accent-[rgb(21,94,239)] align-middle';
  return (<div>
    {!!bulk && !!on.length && <div className="mb-3 flex flex-wrap items-center gap-2 rounded-md bg-brand-soft/60 px-3 py-2 text-13 font-medium text-ink"><span className="mr-auto">{on.length} selected</span>{bulk.map((b) => <button key={b.label} type="button" onClick={() => { b.run(on); setTicked([]); }} className={cx('h-8 rounded-md border border-line-strong bg-surface px-3 font-semibold', b.bad ? 'text-bad' : 'text-ink-strong')}>{b.label}</button>)}<button type="button" onClick={() => setTicked([])} className="h-8 px-2 text-brand-link">Clear</button></div>}
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead><tr className="h-[42px] bg-surface-sunken text-sm text-ink-strong [&>th+th]:border-l [&>th]:border-line">{bulk && <th className="w-11 text-center"><input type="checkbox" aria-label="Select all" checked={all} onChange={() => setTicked(all ? ticked.filter((id) => !shown.some((r) => r.id === id)) : [...new Set([...ticked, ...shown.map((r) => r.id)])])} className={TICK} /></th>}{cols.map((c) => <th key={c.head} className={cx('whitespace-nowrap px-4 font-semibold', c.right && 'text-right', c.wide && 'w-[40%]', c.hide && HIDE[c.hide])}>{c.head}</th>)}{menu && <th className="w-12" aria-label="More" />}</tr></thead>
          <tbody>
            {!at && top.map((f) => (
              <tr key={f.id} data-id={f.id} data-drop={f.id} onClick={f.open} className={cx('cursor-pointer border-t border-line text-ink hover:bg-surface-sunken', lined && '[&>td+td]:border-l [&>td]:border-line')}>
                {bulk && <td />}{cols.map((c, i) => <td key={c.head} className={cx(pad, 'align-middle', c.right && 'text-right', c.hide && HIDE[c.hide])}>{!i && <span className="flex items-center gap-2.5 text-ink-strong"><FolderIcon size={17} className="shrink-0 text-ink-gray" />{f.name}</span>}</td>)}
                {menu && <td className="pr-2 text-right" onClick={(e) => e.stopPropagation()}><Dots items={f.menu} label={`More for ${f.name}`} /></td>}
              </tr>
            ))}
            {shown.map((r) => (
              <tr key={r.id} data-id={r.id} onClick={onRow ? () => onRow(r) : undefined} className={cx('border-t border-line text-ink', onRow && 'cursor-pointer hover:bg-surface-sunken', lined && '[&>td+td]:border-l [&>td]:border-line')}>
                {bulk && <td className="text-center" onClick={(e) => e.stopPropagation()}><input type="checkbox" aria-label="Select" checked={ticked.includes(r.id)} onChange={() => setTicked((l) => (l.includes(r.id) ? l.filter((x) => x !== r.id) : [...l, r.id]))} className={TICK} /></td>}{cols.map((c) => <td key={c.head} className={cx(pad, 'align-middle', c.right && 'text-right', c.hide && HIDE[c.hide])}>{c.cell(r)}</td>)}
                {menu && <td className={lined ? 'px-1 text-center' : 'pr-2 text-right'} onClick={(e) => e.stopPropagation()}><Dots items={menu(r)} /></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && !top.length && <div className="border-t border-line px-4 py-14 text-center text-sm text-ink-gray">{empty}</div>}
    </div>
      {!!rows.length && (
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2.5 text-13 text-ink-strong">
          <span>Rows per page</span><select aria-label="Rows per page" value={size} onChange={(e) => { setSize(+e.target.value); setPage(0); }} className="h-8 rounded border border-line-strong bg-surface px-1.5 text-sm">{sizes.map((n) => <option key={n}>{n}</option>)}</select>
          <span>{at * size + 1} - {Math.min(rows.length, (at + 1) * size)} of {rows.length}</span>
          <button type="button" disabled={!at} onClick={() => setPage(at - 1)} className={move}>Previous</button><span className="grid h-8 min-w-8 place-items-center rounded border border-brand px-2 font-medium text-brand-link">{at + 1}</span><button type="button" disabled={at >= pages - 1} onClick={() => setPage(at + 1)} className={move}>Next</button>
        </div>
      )}
    </div>
  );
}

export interface Folder { id: string; name: string; open: () => void; menu: MenuItem[] }
export interface MenuItem { label: string; run: () => void; bad?: boolean }
export function Dots({ items, label = 'More', children, width = 200 }: { items: MenuItem[]; label?: string; children?: ReactNode; width?: number }) {
  const [open, setOpen] = useState(false), button = useRef<HTMLButtonElement>(null), layer = useRef<HTMLDivElement>(null), [at, setAt] = useState({ x: 0, y: 0 });
  useLayoutEffect(() => { if (!open || !button.current) return; const b = place(button.current, layer.current!), h = items.length * 36 + 12; setAt({ x: Math.max(8, Math.min(b.right - width, b.W - width - 8)), y: b.bottom + h > b.H ? b.top - h - 4 : b.bottom + 4 }); }, [open, items.length, width]);
  if (!items.length) return null;
  return (
    <>
      <button ref={button} type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} className={children ? undefined : 'inline-grid h-7 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-ink'}>{children ?? <MoreVertical size={16} />}</button>
      {open && out(
        <div ref={layer} className="fixed left-0 top-0 z-[55] h-full w-full" onClick={() => setOpen(false)}>
          <div role="menu" style={{ left: at.x, top: at.y, width }} className="animate-pop absolute rounded-lg border border-line bg-surface p-1.5 shadow-pop">
            {items.map((i) => <button key={i.label} role="menuitem" type="button" onClick={i.run} className={cx('flex h-9 w-full items-center rounded-md px-2.5 text-left text-sm font-medium hover:bg-surface-sunken', i.bad ? 'text-bad' : 'text-ink-strong')}>{i.label}</button>)}
          </div>
        </div>)}
    </>
  );
}

export function Drawer({ open, onClose, title, children, foot, width = 500, tour }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; foot?: ReactNode; width?: number; tour?: string }) {
  useEffect(() => { if (!open) return; const f = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [open, onClose]);
  if (!open) return null;
  return out(
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" data-tour={tour}>
      <div className="absolute inset-0 bg-ink/60" onClick={onClose} />
      <div style={{ width }} className="animate-side relative flex h-full max-w-[96%] flex-col bg-surface shadow-pop">
        <div className="flex min-h-[60px] shrink-0 items-center justify-between gap-3 border-b border-line px-5 py-3"><div className="min-w-0 flex-1 text-base font-semibold text-ink">{title}</div><button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-ink"><X size={18} /></button></div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {foot && <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line px-5 py-3">{foot}</div>}
      </div>
    </div>);
}

export function Field({ label, children, hint, must }: { label: string; children: ReactNode; hint?: string; must?: boolean }) {
  return <label className="block"><span className="mb-1.5 block text-13 font-medium text-ink-strong">{label}{must && <span className="text-bad"> *</span>}</span>{children}{hint && <span className="mt-1 block text-xs text-ink-gray">{hint}</span>}</label>;
}
export const INPUT = 'h-9 w-full rounded-md border border-line-strong bg-surface px-3 text-sm text-ink outline-none placeholder:text-ink-subtle focus:border-brand focus:ring-2 focus:ring-brand/20';
export const AREA = 'w-full resize-y rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-ink outline-none placeholder:text-ink-subtle focus:border-brand focus:ring-2 focus:ring-brand/20';

export function Find({ value, onChange, label = 'Search' }: { value: string; onChange: (v: string) => void; label?: string }) {
  return <label className="flex h-9 w-[220px] items-center gap-2 rounded-md border border-line-strong bg-surface px-2.5 text-ink-gray focus-within:border-brand"><Search size={15} /><input value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} placeholder={label} className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-subtle" /></label>;
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={(e) => { e.stopPropagation(); onChange(!on); }} className={cx('relative h-5 w-9 shrink-0 rounded-full transition-colors', on ? 'bg-brand' : 'bg-line-strong')}><span className={cx('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-all', on ? 'left-[18px]' : 'left-0.5')} /></button>;
}

export function Number({ label, value, small, tone }: { label: string; value: ReactNode; small?: ReactNode; tone?: 'red' }) {
  return <div className="rounded-lg border border-line bg-surface px-4 py-3.5 shadow-card"><p className="text-13 font-medium text-ink-gray">{label}</p><p className={cx('mt-1 text-2xl font-semibold leading-8', tone === 'red' ? 'text-bad' : 'text-ink')}>{value}</p>{small && <p className="mt-0.5 text-xs text-ink-gray">{small}</p>}</div>;
}

export const day = (iso: string | number) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(new Date(iso).getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' as const }) });
export const dayTime = (iso: string | number) => `${day(iso)}, ${new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
/** As the lists of Sites and Marketing write it: "Dec 15, 2026 11:41 PM". */
export const stamp = (iso: string | number) => `${new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} ${new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
export const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
/** White or dark words, whichever can be read on that color. */
export function onColor(hex: string): string { const m = hex.replace('#', '').match(/../g); if (!m || m.length < 3) return '#fff'; const [r, g, b] = m.map((x) => parseInt(x, 16)); return (r * 299 + g * 587 + b * 114) / 1000 > 165 ? '#101828' : '#ffffff'; }
