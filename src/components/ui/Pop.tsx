/**
 * The small and the big boxes of Kleegr's newer screens, in one place: the menu that drops from a
 * button (`Pop`), the older plain menu (`OldMenu`), the side that slides in from the right (`Side`),
 * the window in the middle (`Win`), and a field that opens a list to search in (`Choose`).
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown, Save, Search, X, type LucideIcon } from 'lucide-react';
import { out } from '@/canvas/home';
import { cx } from '@/utils';

/** Closes on a press beside it and on Escape. Whatever carries `data-pop` counts as inside. */
export function useShut(open: boolean, close: () => void) {
  const now = useRef(close); now.current = close;
  useEffect(() => {
    if (!open) return;
    const press = (e: PointerEvent) => { if (!(e.target as Element).closest?.('[data-pop]')) now.current(); }, key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); now.current(); } };
    window.addEventListener('pointerdown', press); window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('pointerdown', press); window.removeEventListener('keydown', key, true); };
  }, [open]);
}
/** Where a button stands inside a box, in the box's own pixels (also when a piece on the screen is drawn bigger). */
export function spot(el: Element, box: HTMLElement) { const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(), z = b.width / box.offsetWidth || 1; return { x: (a.left - b.left) / z, y: (a.top - b.top) / z, w: a.width / z, h: a.height / z, wide: box.offsetWidth, high: box.offsetHeight }; }

const SOFT = 'shadow-[0_16px_32px_-8px_rgba(16,24,40,0.14),0_4px_8px_-4px_rgba(16,24,40,0.06)]';
export function Pop({ className, style, label, children }: { className?: string; style?: React.CSSProperties; label?: string; children: ReactNode }) {
  return <div data-pop role="dialog" aria-label={label} style={style} className={cx('animate-pop absolute z-30 rounded-xl border border-line bg-surface text-left', SOFT, className)}>{children}</div>;
}
export const PopLine = () => <div className="my-1 h-px bg-line" />;
export function PopRow({ icon: Icon, on, right, bad, off, children, onClick }: { icon?: LucideIcon; on?: boolean; right?: ReactNode; bad?: boolean; off?: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={on} disabled={off} onClick={onClick} className={cx('mx-1 flex h-8 w-[calc(100%-8px)] items-center gap-2 rounded-md px-2 text-left text-13 hover:bg-[#f2f4f7]', on ? 'bg-[#f2f4f7] font-medium text-ink' : 'font-[450]', bad ? 'text-[#b42318]' : !on && 'text-ink-strong', off && '!text-ink-subtle hover:bg-transparent')}>
      {Icon && <Icon size={14} className={cx('shrink-0', bad ? 'text-[#d92d20]' : 'text-ink-subtle')} />}<span className="min-w-0 flex-1 truncate">{children}</span>{right}{on && <Check size={14} className="shrink-0 text-ink-gray" />}
    </button>);
}
export function PopSearch({ value, onChange, hint = 'Find a field', plain }: { value: string; onChange: (v: string) => void; hint?: string; /** Inside a list of a form: a small box instead of a line. */ plain?: boolean }) {
  return <label className={cx('flex items-center gap-2 px-3 text-ink-subtle', plain ? 'mx-2 my-2 h-8 rounded-lg border border-line' : 'h-10 border-b border-line')}><Search size={14} className="shrink-0" /><input autoFocus={matchMedia('(pointer: fine)').matches} value={value} onChange={(e) => onChange(e.target.value)} placeholder={hint} aria-label={hint} className="min-w-0 flex-1 bg-transparent text-13 text-ink outline-none placeholder:text-ink-gray" /></label>;
}

/** The older menus: plain rows, no line around. */
export function OldMenu({ className, style, children }: { className?: string; style?: React.CSSProperties; children: ReactNode }) {
  return <div data-pop role="menu" style={style} className={cx('animate-pop absolute z-30 rounded bg-surface py-1 shadow-[0_3px_6px_-4px_rgba(0,0,0,.12),0_6px_16px_0_rgba(0,0,0,.08),0_9px_28px_8px_rgba(0,0,0,.05)]', className)}>{children}</div>;
}
export function OldRow({ icon: Icon, children, onClick, off }: { icon?: LucideIcon; children: ReactNode; onClick: () => void; off?: boolean }) {
  return <button type="button" role="menuitem" disabled={off} onClick={onClick} className="flex h-[34px] w-full items-center gap-2 whitespace-nowrap px-3 text-left text-sm text-ink-strong hover:bg-[#f3f3f5] disabled:text-ink-subtle">{Icon && <Icon size={16} className="shrink-0" />}{children}</button>;
}

/** A black word under the finger. */
export const Hint = ({ children, up }: { children: ReactNode; /** Above it, where there's no room below. */ up?: boolean }) => <span role="tooltip" className={cx('pointer-events-none absolute left-1/2 z-40 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink px-2 py-1.5 text-xs font-medium leading-4 text-white [@media(hover:hover)]:group-hover/hint:block', up ? 'bottom-full mb-1.5' : 'top-full mt-1.5')}>{children}</span>;

function useEsc(close: () => void, on = true) { const now = useRef(close); now.current = close; useEffect(() => { if (!on) return; const key = (e: KeyboardEvent) => { if (e.key === 'Escape') now.current(); }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [on]); }

export function Side({ title, pill, line, width, tour, onClose, footer, children, body }: { title: string; pill?: string; line?: string; width: number; tour?: string; onClose: () => void; footer?: ReactNode; children: ReactNode; body?: string }) {
  useEsc(onClose);
  return out(
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-[#101828]/[.32] backdrop-blur-[2px]" onClick={onClose} />
      <div data-tour={tour} style={{ maxWidth: width }} className="animate-side relative flex h-full w-full flex-col bg-surface shadow-[-16px_0_40px_-12px_rgba(16,24,40,0.18)]">
        <header className="flex h-[78px] shrink-0 items-start gap-3 border-b border-line px-5 pt-[18px]">
          <div className="min-w-0 flex-1"><h2 className="flex items-center gap-2 text-base font-semibold leading-6 text-ink">{title}{pill && <span className="rounded-full bg-brand-soft px-2 text-[11.5px] font-semibold leading-5 text-brand">{pill}</span>}</h2>{line && <p className="truncate text-[12.5px] leading-[18px] text-ink-gray">{line}</p>}</div>
          <button onClick={onClose} aria-label="Close" className="-mr-1.5 grid h-8 w-8 shrink-0 place-items-center rounded-md text-ink-gray hover:bg-[#f2f4f7]"><X size={18} /></button>
        </header>
        <div className={cx('min-h-0 flex-1 overflow-y-auto px-5 py-4', body)}>{children}</div>
        {footer && <footer className="relative flex h-[59px] shrink-0 items-center gap-2 border-t border-line bg-[#fcfcfd] px-5">{footer}</footer>}
      </div>
    </div>);
}
/** The buttons at the foot of a side. */
/** The older side: the page behind goes dark, a plain head, the X in a small gray box. */
export function OldSide({ title, width, tour, onClose, footer, children, flush }: { title: string; width: number; tour?: string; onClose: () => void; footer?: ReactNode; children: ReactNode; /** Nothing around what stands in it. */ flush?: boolean }) {
  useEsc(onClose);
  return out(
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-[#0c111d]/70" onClick={onClose} />
      <div data-tour={tour} style={{ maxWidth: width }} className="animate-side relative flex h-full w-full flex-col bg-surface shadow-pop">
        <header className="flex h-[60px] shrink-0 items-center gap-3 border-b border-line px-6"><h2 className="min-w-0 flex-1 truncate text-15 font-semibold text-ink">{title}</h2><button onClick={onClose} aria-label="Close" className="grid h-7 w-7 shrink-0 place-items-center rounded bg-[#f2f4f7] text-ink hover:bg-line"><X size={20} /></button></header>
        <div className={cx('min-h-0 flex-1 overflow-y-auto', !flush && 'px-6 py-4')}>{children}</div>
        {footer && <footer className="flex h-16 shrink-0 items-center justify-end gap-3 border-t border-line px-3 sm:pr-4">{footer}</footer>}
      </div>
    </div>);
}
/** The buttons at its foot. */
export function OldFoot({ main, off, tour, children, onClick }: { main?: boolean; off?: boolean; tour?: string; children: ReactNode; onClick: () => void }) {
  return <button type="button" data-tour={tour} disabled={off} onClick={onClick} className={cx('h-10 shrink-0 rounded-lg px-4 text-sm font-semibold', main ? 'bg-brand text-brand-fg hover:bg-brand-link disabled:bg-[#b2ccff]' : 'border border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')}>{children}</button>;
}
/** "You have unsaved changes": before what he filled in is thrown away. */
export function Unsaved({ onKeep, onDrop }: { onKeep: () => void; onDrop: () => void }) {
  return out(
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0c111d]/60 p-4 backdrop-blur-[4px]" role="alertdialog" aria-modal="true" aria-label="You have unsaved changes">
      <div className="animate-pop w-full max-w-[400px] rounded-xl bg-surface p-6 shadow-pop">
        <p className="flex justify-between"><span className="grid h-11 w-11 place-items-center rounded-full border-8 border-[#fffaeb] bg-[#fef0c7] text-[#dc6803]"><Save size={18} /></span><button onClick={onKeep} aria-label="Close" className="grid h-8 w-8 place-items-center text-ink-gray"><X size={20} /></button></p>
        <h2 className="mt-4 text-lg font-semibold text-ink">You have unsaved changes</h2><p className="mt-1 text-sm text-ink-muted">If you discard changes, you will lose all the information you had entered.</p>
        <p className="mt-7 flex justify-end gap-3"><button type="button" onClick={onKeep} className="h-10 rounded-lg border border-line-strong px-4 text-sm font-semibold text-ink-strong hover:bg-surface-sunken">Keep editing</button><button type="button" onClick={onDrop} className="h-10 rounded-lg bg-[#d92d20] px-4 text-sm font-semibold text-white hover:bg-[#b42318]">Discard changes</button></p>
      </div>
    </div>);
}

export function Foot({ main, off, tour, children, onClick, bad }: { main?: boolean; off?: boolean; tour?: string; bad?: boolean; children: ReactNode; onClick: () => void }) {
  return <button type="button" data-tour={tour} disabled={off} onClick={onClick} className={cx('flex h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-13 font-semibold', main ? (bad ? 'bg-[#d92d20] text-white hover:bg-[#b42318]' : 'bg-brand text-brand-fg hover:bg-brand-link disabled:bg-[#a4bcfd]') : 'border border-line-strong bg-surface text-ink-strong shadow-xs hover:bg-surface-sunken')}>{children}</button>;
}

/** A window in the middle. A press beside it doesn't close it, so nothing he filled in is lost. */
export function Win({ title, line, width, tour, onClose, footer, children }: { title: string; line?: string; width: number; tour?: string; onClose: () => void; footer?: ReactNode; children: ReactNode }) {
  return out(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div data-tour={tour} style={{ maxWidth: width }} className="animate-pop flex max-h-full w-full flex-col bg-surface shadow-pop sm:rounded-xl">
        <header className="flex shrink-0 items-start gap-3 px-6 pt-5"><div className="min-w-0 flex-1"><h2 className="text-lg font-medium leading-7 text-ink">{title}</h2>{line && <p className="text-sm text-ink-muted">{line}</p>}</div><button onClick={onClose} aria-label="Close" className="-mr-2 grid h-9 w-9 shrink-0 place-items-center rounded text-ink hover:bg-surface-sunken"><X size={22} strokeWidth={1.8} /></button></header>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-2 pt-5">{children}</div>
        {footer && <footer className="flex shrink-0 justify-end gap-3 px-6 pb-6 pt-4">{footer}</footer>}
      </div>
    </div>);
}

export interface Option { value: string; label: string; icon?: LucideIcon; group?: string }
/** A field that opens a list. With `many` there are boxes to tick and it stays open. */
export function Choose({ label, value, many, options, onPick, hint = 'Select', search, icon, className, width, opened, onShut }: { label: string; value: string | string[]; many?: boolean; options: Option[]; onPick: (v: string[]) => void; hint?: string; search?: string; icon?: LucideIcon; className?: string; /** How wide the list is. */ width?: number; /** Its list is open from the start. */ opened?: boolean; onShut?: () => void }) {
  const [open, show] = useState(!!opened), [q, setQ] = useState(''), root = useRef<HTMLDivElement>(null), picked = Array.isArray(value) ? value : value ? [value] : [], w = q.trim().toLowerCase(), setOpen = (v: boolean) => { show(v); if (!v) onShut?.(); };
  useEffect(() => { if (!open) return; const shut = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); }, key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } }; window.addEventListener('pointerdown', shut); window.addEventListener('keydown', key, true); return () => { window.removeEventListener('pointerdown', shut); window.removeEventListener('keydown', key, true); }; }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const l = options.filter((o) => !w || o.label.toLowerCase().includes(w)), names = picked.map((v) => options.find((o) => o.value === v)?.label ?? v), Icon = icon ?? options.find((o) => o.value === picked[0])?.icon;
  return (
    <div ref={root} className={cx('relative', className)}>
      <button type="button" aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={() => { setOpen(!open); setQ(''); }} className={cx('flex min-h-[32px] w-full items-center gap-1.5 rounded-lg border bg-surface px-2.5 text-left text-13 text-ink', open ? 'border-[#84adff] ring-4 ring-[#d1e0ff]/60' : 'border-line hover:border-line-strong')}>
        {many && names.length ? <span className="flex min-w-0 flex-1 flex-wrap gap-1 py-1">{names.map((x, i) => <span key={x} className="flex h-[22px] max-w-full items-center gap-1 rounded-md bg-[#f2f4f7] pl-1.5 pr-1 text-xs text-ink-strong"><span className="truncate">{x}</span><X size={12} role="button" aria-label={`Take ${x} off`} onClick={(e) => { e.stopPropagation(); onPick(picked.filter((_, n) => n !== i)); }} className="shrink-0 text-ink-gray hover:text-ink" /></span>)}</span>
          : <>{Icon && names.length > 0 && <Icon size={14} className="shrink-0 text-ink-gray" />}<span className={cx('min-w-0 flex-1 truncate', !names.length && 'text-ink-gray')}>{names[0] ?? hint}</span></>}
        <ChevronDown size={14} className={cx('shrink-0 text-ink-gray transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div role="listbox" style={{ width }} className={cx('animate-pop absolute left-0 top-full z-40 mt-1 min-w-full rounded-lg border border-line bg-surface', SOFT)}>
          {(search || options.length > 8) && <PopSearch plain value={q} onChange={setQ} hint={search ?? 'Search...'} />}
          <div className="max-h-[224px] overflow-y-auto pb-1 pt-0.5">
            {l.map((o, i) => { const on = picked.includes(o.value); return <div key={o.value}>{o.group && o.group !== l[i - 1]?.group && <p className="px-3 pb-1 pt-2 text-11 font-semibold uppercase tracking-wide text-ink-gray">{o.group}</p>}
              <button type="button" role="option" aria-selected={on} onClick={() => { if (many) onPick(on ? picked.filter((x) => x !== o.value) : [...picked, o.value]); else { onPick([o.value]); setOpen(false); } }} className={cx('mx-1 flex h-8 w-[calc(100%-8px)] items-center gap-2 rounded-md px-2 text-left text-13 hover:bg-[#f2f4f7]', on && !many ? 'bg-[#f2f4f7] font-medium text-ink' : 'text-ink-strong')}>{many && <span aria-hidden className={cx('tick grid place-items-center', on && '!border-brand !bg-brand')}>{on && <Check size={11} strokeWidth={3} className="text-white" />}</span>}{o.icon && <o.icon size={14} className="shrink-0 text-ink-subtle" />}<span className="min-w-0 flex-1 truncate">{o.label}</span>{on && !many && <Check size={14} className="text-ink-gray" />}</button></div>; })}
            {!l.length && <p className="px-3 py-4 text-center text-13 text-ink-gray">Nothing with that name</p>}
          </div>
        </div>)}
    </div>);
}
