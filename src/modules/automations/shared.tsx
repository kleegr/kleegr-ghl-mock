import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronRight, Lightbulb, Maximize2, Minimize2, MoreHorizontal, MoreVertical, X, type LucideIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { Run, Step, Workflow } from '@/types';
import { cx } from '@/utils';
import { KindIcon } from './kinds';

export const longDate = (iso?: string) => (iso ? new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).replace(/, (\d{4}),/, ' $1,') : '');
export const running = (r: Run) => !r.endedAt;

export function StatusPill({ on, small }: { on: boolean; small?: boolean }) {
  return <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border text-xs font-medium', small ? 'h-5 px-1.5' : 'h-6 px-2', on ? 'border-[#abefc6] bg-good-soft text-good' : 'border-line bg-surface-sunken text-ink-strong')}>{on ? 'Published' : 'Draft'}</span>;
}

export function Switch({ on, onChange, label, tour, disabled }: { on: boolean; onChange: (on: boolean) => void; label: string; tour?: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} title={label} disabled={disabled} data-tour={tour} onClick={(e) => { e.stopPropagation(); onChange(!on); }}
      className={cx('relative h-5 w-9 shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50', on ? 'bg-[#12b76a]' : 'bg-line-strong')}>
      <span className={cx('absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform', on && 'translate-x-4')} />
    </button>
  );
}

export interface MenuItem { label: string; icon?: LucideIcon; run: () => void; bad?: boolean; off?: boolean; /** A line above it. */ line?: boolean }
/** The three dots with a list behind them. */
export function Dots({ items, label, className, up, flat }: { items: MenuItem[]; label: string; className?: string; up?: boolean; /** Lying, not standing. */ flat?: boolean }) {
  const [open, setOpen] = useState(false), ref = useRef<HTMLSpanElement>(null);
  useEffect(() => { if (!open) return; const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('pointerdown', away, true); return () => document.removeEventListener('pointerdown', away, true); }, [open]);
  return (
    <span ref={ref} className={cx('relative inline-block', className)} onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-[#f2f4f7] hover:text-ink">{flat ? <MoreHorizontal size={16} /> : <MoreVertical size={16} />}</button>
      {open && (
        <span role="menu" className={cx('animate-in absolute right-0 z-30 block w-max min-w-[200px] rounded-lg border border-line bg-surface p-1 shadow-pop', up ? 'bottom-full mb-1' : 'top-full mt-1')}>
          {items.map((i) => (
            <button key={i.label} type="button" role="menuitem" disabled={i.off} onClick={() => { setOpen(false); i.run(); }} className={cx('relative flex h-[34px] w-full items-center gap-2 whitespace-nowrap rounded-md px-2.5 text-left text-sm hover:bg-surface-sunken disabled:pointer-events-none disabled:text-ink-subtle', i.bad ? 'text-bad' : 'text-ink-strong', i.line && 'mt-[9px] before:absolute before:-top-[5px] before:left-0 before:h-px before:w-full before:bg-line')}>
              {i.icon && <i.icon size={15} strokeWidth={1.8} />}{i.label}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}

/** The whole automation as a row of small icons. */
export function MiniFlow({ workflow: w, most = 5, size = 24 }: { workflow: Pick<Workflow, 'triggers' | 'steps'>; most?: number; size?: number }) {
  const flat = (l: Step[] = []): Step[] => l.flatMap((s) => [s, ...flat(s.yes), ...flat(s.no)]), all = flat(w.steps), some = all.slice(0, most);
  return (
    <span className="flex items-center">
      {(w.triggers ?? []).slice(0, 1).map((t) => <KindIcon key={t.id} trigger={t.kind} size={size} />)}
      {some.map((s) => <span key={s.id} className="flex items-center"><ChevronRight size={12} className="text-line-strong" /><KindIcon step={s.kind} size={size} /></span>)}
      {all.length > most && <span className="ml-1.5 text-xs text-ink-gray">+{all.length - most}</span>}
    </span>
  );
}

/** A panel at the side of the builder: head with an X, a middle that scrolls, buttons at the foot. */
/** As wide as the real one's. */
export const WIDE = 'w-[484px] xl:w-[537px]';
export function Panel({ title, line, tools, lead, icon, onClose, children, foot, side = 'right', width = 'w-[380px]', tour, learn }: { title: ReactNode; /** What it does, under the name. */ line?: string; /** Buttons before the X. */ tools?: ReactNode; /** Buttons at the left, in a row of their own over the name. */ lead?: ReactNode; /** What "Learn more" says; with it the name stands under that row. */ learn?: string; icon?: ReactNode; onClose: () => void; children: ReactNode; foot?: ReactNode; side?: 'left' | 'right'; width?: string; tour?: string }) {
  const [big, setBig] = useState(false), name = typeof title === 'string' ? title : 'This', sign = 'grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-ink', shut = <button type="button" onClick={onClose} aria-label="Close" className={sign}><X size={18} /></button>;
  return (
    <section aria-label={typeof title === 'string' ? title : undefined} data-tour={tour} className={cx('animate-side flex h-full max-w-full shrink-0 flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-card', big ? 'w-[760px]' : width, side === 'left' && 'animate-in')}>
      {learn !== undefined ? <header className="shrink-0 pl-4 pr-3">
        <div className="flex h-11 items-center gap-1">{lead}<span className="flex-1" />
          <button type="button" onClick={() => useStore.getState().pushToast({ title: name, description: learn, variant: 'info' })} className="mr-1 flex h-7 items-center gap-1.5 rounded-full bg-[#eff4ff] px-2.5 text-xs font-medium text-brand-link hover:bg-brand-soft"><Lightbulb size={14} />Learn more</button>
          <button type="button" onClick={() => setBig(!big)} aria-label={big ? 'Make it smaller' : 'Make it bigger'} title={big ? 'Make it smaller' : 'Make it bigger'} aria-pressed={big} className={sign}>{big ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>{shut}</div>
        <div className="flex items-center gap-3 pb-3">{icon}<div className="min-w-0 flex-1"><h2 className="truncate text-base font-medium text-ink">{title}</h2>{line && <p className="truncate text-sm text-ink-gray">{line}</p>}</div>{tools}</div>
      </header> : <header className={cx('flex shrink-0 items-center gap-2.5 border-b border-line pl-4 pr-3', line ? 'h-[68px]' : 'h-14')}>
        {icon}<div className="min-w-0 flex-1"><h2 className="truncate text-base font-semibold text-ink">{title}</h2>{line && <p className="truncate text-13 text-ink-gray">{line}</p>}</div>{tools}{shut}
      </header>}
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      {foot && <footer className="shrink-0 border-t border-line px-4 py-3">{foot}</footer>}
    </section>
  );
}
/** Two halves to choose from, over the whole width. */
export function Halves<T extends string>({ label, list, at, set, className }: { label: string; list: readonly (readonly [T, string])[]; at: T; set: (x: T) => void; className?: string }) {
  return <div role="tablist" aria-label={label} className={cx('flex overflow-hidden rounded-lg border border-line-strong', className)}>{list.map(([id, l], i) => <button key={id} type="button" role="tab" aria-selected={at === id} onClick={() => set(id)} className={cx('h-9 flex-1 text-sm font-medium', i > 0 && 'border-l border-line-strong', at === id ? 'bg-brand-soft text-brand-link' : 'text-ink-muted hover:bg-surface-sunken')}>{l}</button>)}</div>;
}
export const LABEL = 'mb-1.5 block text-sm font-medium text-ink';
export const AREA = 'w-full resize-none rounded border border-line-strong bg-surface px-2.5 py-2 text-sm text-ink outline-none placeholder:text-ink-gray focus:border-brand focus:ring-2 focus:ring-brand/20';
