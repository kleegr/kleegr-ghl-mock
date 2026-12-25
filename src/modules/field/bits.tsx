/** Small pieces that all field pages share: pills, menus, the drawer from the right, fields. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { out } from '@/canvas/home';
import { pageSize } from '@/frame/eyes';
import { Check, ChevronDown, MoreVertical, X, type LucideIcon } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import { Avatar, Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { cx } from '@/utils';
import type { Contact, User } from '@/types';
import { Picture } from './Pictures';
import { nameOf, type Look } from './words';

/** On a big standing screen the whole page is drawn larger. What the browser measures has to be divided by this. */
export const scale = () => { const b = document.body; return b.getBoundingClientRect().width / (b.offsetWidth || 1) || 1; };

export const Pill = ({ look, className }: { look: Look; className?: string }) => <span className={cx('inline-flex h-6 items-center whitespace-nowrap rounded-full px-2 text-13 font-medium', look.cls, className)}>{look.label}</span>;
export const Dot = ({ color, className }: { color: string; className?: string }) => <i className={cx('inline-block h-2 w-2 shrink-0 rounded-full', className)} style={{ background: color }} />;
/** A worker's round initials in his own color. */
export const Face = ({ user, size = 24 }: { user?: User; size?: number }) => user?.photo ? <span className="inline-grid shrink-0 rounded-full" style={{ boxShadow: `0 0 0 ${size > 40 ? 3 : 2}px ${user.avatarColor}` }}><Picture id={user.photo} size={size} round /></span> : (
  <span className="inline-grid shrink-0 place-items-center rounded-full font-semibold text-white" style={{ width: size, height: size, fontSize: size < 28 ? 10 : size < 30 ? 12 : 13, background: user?.avatarColor ?? '#98a2b3' }} aria-hidden>{user ? user.name.split(' ').map((w) => w[0]).slice(0, 2).join('') : '?'}</span>
);

/** The customer's name; a press opens the contact. */
export function Customer({ contact, face, className }: { contact?: Contact; face?: boolean; className?: string }) {
  const go = useGo();
  if (!contact) return <span className="text-ink-gray">No customer</span>;
  return (
    <span className={cx('inline-flex min-w-0 items-center gap-2', className)}>
      {face && <Avatar name={nameOf(contact)} size="xs" />}
      <button type="button" className="min-w-0 truncate text-left text-sm text-brand-link hover:underline" onClick={(e) => { e.stopPropagation(); go('/contacts', ['contact', contact.id]); }}>{nameOf(contact)}</button>
    </span>
  );
}

/* ── things that open ───────────────────────────────── */
const hush = (e: { stopPropagation: () => void }) => e.stopPropagation();

/** A white box under (or over) the button that opened it. */
export function Pop({ button, children, width = 232, align = 'left', label }: { button: (toggle: () => void, open: boolean) => ReactNode; children: (close: () => void) => ReactNode; width?: number; align?: 'left' | 'right'; label: string }) {
  const [open, setOpen] = useState(false), at = useRef<HTMLSpanElement>(null), [pos, setPos] = useState<CSSProperties>({ visibility: 'hidden' });
  useLayoutEffect(() => {
    if (!open || !at.current) return;
    const k = scale(), r = at.current.getBoundingClientRect(), { W, H } = pageSize(), below = H - r.bottom / k - 12, above = r.top / k - 12;
    const left = Math.max(8, Math.min(W - width - 8, align === 'right' ? r.right / k - width : r.left / k));
    setPos(below >= 280 || below >= above ? { left, top: r.bottom / k + 4, maxHeight: below } : { left, bottom: H - r.top / k + 4, maxHeight: above });
  }, [open, width, align]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); setOpen(false); } };
    window.addEventListener('keydown', key, true); return () => window.removeEventListener('keydown', key, true);
  }, [open]);
  return (
    <span ref={at} className="inline-flex min-w-0" onClick={hush}>
      {button(() => setOpen((o) => !o), open)}
      {open && out(
        <div onClick={hush} onMouseDown={hush} onTouchStart={hush} onPointerDown={hush}>
          <div className="fixed inset-0 z-[54]" onClick={() => setOpen(false)} />
          <div role="menu" aria-label={label} className="animate-in fixed z-[55] overflow-y-auto rounded-lg border border-line bg-surface p-1 shadow-pop" style={{ width, ...pos }}>{children(() => setOpen(false))}</div>
        </div>)}
    </span>
  );
}

export interface Item { label: string; about?: string; icon?: LucideIcon; onPick: () => void; on?: boolean; danger?: boolean; tour?: string; line?: boolean }
export function Items({ items, close }: { items: Item[]; close: () => void }) {
  return <>{items.map((x) => (
    <button key={x.label} type="button" role="menuitem" data-tour={x.tour} onClick={() => { close(); x.onPick(); }} className={cx('flex min-h-[36px] w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm', x.on ? 'bg-brand-soft text-ink' : 'hover:bg-surface-sunken', x.danger ? 'text-bad' : 'text-ink-strong', x.line && 'mt-1 border-t border-line')}>
      {x.icon && <x.icon size={16} className={cx('shrink-0', x.danger ? 'text-bad' : 'text-ink-gray')} />}
      <span className="min-w-0 flex-1"><span className="block truncate">{x.label}</span>{x.about && <span className="block text-xs text-ink-gray">{x.about}</span>}</span>
      {x.on && <Check size={16} className="shrink-0 text-brand" />}
    </button>
  ))}</>;
}
/** The three dots at the end of a row. */
export const Dots = ({ items, label = 'More', tour, boxed }: { items: Item[]; label?: string; tour?: string; boxed?: boolean }) => (
  <Pop label={label} align="right" button={(toggle) => <button type="button" aria-label={label} data-tour={tour} onClick={toggle} className={cx('grid shrink-0 place-items-center text-ink-muted', boxed ? 'h-9 w-10 rounded-md border border-line-strong bg-surface shadow-xs hover:bg-surface-sunken' : 'h-8 w-8 rounded-md hover:bg-[#f2f4f7]')}><MoreVertical size={16} /></button>}>
    {(close) => <Items items={items} close={close} />}
  </Pop>
);

/** A white button with an arrow that opens a list to choose from. */
export function Choose<T extends string>({ label, value, options, onChange, tour, icon: Icon, blue, count, width }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; tour?: string; icon?: LucideIcon; blue?: boolean; count?: number; width?: number }) {
  const now = options.find((o) => o.value === value);
  return (
    <Pop label={label} width={width} button={(toggle) => (
      <button type="button" aria-label={label} data-tour={tour} onClick={toggle} className={cx('inline-flex h-9 min-w-0 items-center gap-2 rounded border px-3 text-sm font-medium shadow-xs', blue ? 'border-[#84adff] bg-brand-soft text-brand-link' : 'border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')}>
        {Icon && <Icon size={16} className="shrink-0" />}<span className="truncate">{now?.label ?? label}</span>{count !== undefined && <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#d1e0ff] px-1 text-xs">{count}</span>}<ChevronDown size={14} className="shrink-0" />
      </button>)}>
      {(close) => <Items close={close} items={options.map((o) => ({ label: o.label, on: o.value === value, onPick: () => onChange(o.value) }))} />}
    </Pop>
  );
}

/** From the right, full height, 500 wide. Esc, X and a press beside it close it. */
export function Drawer({ title, sub, onClose, actions, side, foot, children, tour, id }: { title: ReactNode; sub?: ReactNode; onClose: () => void; actions?: ReactNode; side?: ReactNode; foot?: ReactNode; children: ReactNode; tour?: string; id?: string }) {
  const box = useRef<HTMLDivElement>(null), close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; const all = document.querySelectorAll('[role=dialog]'); if (all[all.length - 1] === box.current) close.current(); };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, []);
  return out(
    <div ref={box} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : 'Details'} data-tour={tour} data-id={id} className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-ink/70" onClick={onClose} />
      <div className="animate-side relative flex h-full w-[500px] max-w-full flex-col bg-surface shadow-pop">
        <header className="flex shrink-0 items-start gap-2 border-b border-line px-5 py-3.5">
          <div className="min-w-0 flex-1"><h2 className="truncate text-base font-semibold text-ink">{title}</h2>{sub}</div>
          {actions}<button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><X size={18} /></button>
        </header>
        <div className="flex min-h-0 flex-1"><div className="min-w-0 flex-1 overflow-y-auto p-5">{children}</div>{side}</div>
        {foot && <footer className="flex shrink-0 items-center gap-3 border-t border-line px-5 py-3">{foot}</footer>}
      </div>
    </div>);
}

export function Confirm({ title, children, yes, danger, onYes, onClose }: { title: string; children: ReactNode; yes: string; danger?: boolean; onYes: () => void; onClose: () => void }) {
  return (
    <Modal open onClose={onClose} title={title} size="sm" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant={danger ? 'danger' : 'primary'} data-tour="field.confirm" onClick={() => { onYes(); onClose(); }}>{yes}</Button></>}>
      <div className="text-sm text-ink-muted">{children}</div>
    </Modal>
  );
}

/* ── fields ─────────────────────────────────────────── */
export const Field = ({ label, must, hint, className, children }: { label: string; must?: boolean; hint?: string; className?: string; children: ReactNode }) => (
  <label className={cx('block min-w-0', className)}><span className="mb-1.5 block text-sm font-medium text-ink">{label}{must && <span className="text-bad"> *</span>}</span>{children}{hint && <span className="mt-1 block text-xs text-ink-gray">{hint}</span>}</label>
);
/** The same look around something that isn't one single field. */
export const Group = ({ label, must, className, children }: { label: string; must?: boolean; className?: string; children: ReactNode }) => (
  <div className={cx('min-w-0', className)}><span className="mb-1.5 block text-sm font-medium text-ink">{label}{must && <span className="text-bad"> *</span>}</span>{children}</div>
);
export const box = 'field h-10 rounded-lg px-3';
export const Tick = ({ on, onChange, children, tour, className }: { on: boolean; onChange: (on: boolean) => void; children: ReactNode; tour?: string; className?: string }) => (
  <label className={cx('flex min-h-[28px] cursor-pointer items-center gap-2.5 text-sm text-ink-strong', className)}><input type="checkbox" className="tick" checked={on} data-tour={tour} onChange={(e) => onChange(e.target.checked)} /><span className="min-w-0">{children}</span></label>
);
export const Switch = ({ on, onChange, label, tour }: { on: boolean; onChange: (on: boolean) => void; label: string; tour?: string }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} data-tour={tour} onClick={(e) => { e.stopPropagation(); onChange(!on); }} className={cx('relative h-5 w-9 shrink-0 rounded-full transition-colors', on ? 'bg-brand' : 'bg-line-strong')}><i className={cx('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-[left]', on ? 'left-[18px]' : 'left-0.5')} /></button>
);
/** Two or three words beside each other, one is chosen. */
export function Seg<T extends string>({ value, options, onChange, tour }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; tour?: string }) {
  return (
    <span className="inline-flex h-9 shrink-0 overflow-hidden rounded-md border border-line-strong bg-surface p-0.5 shadow-xs" role="group" data-tour={tour}>
      {options.map((o) => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className={cx('rounded px-3 text-sm font-medium', o.value === value ? 'bg-brand-soft text-brand-link' : 'text-ink-muted hover:text-ink')}>{o.label}</button>)}
    </span>
  );
}

/* ── the page itself ────────────────────────────────── */
export const Page = ({ children }: { children: ReactNode }) => <div className="min-h-full bg-surface-sunken p-4 md:p-6">{children}</div>;
export const Head = ({ title, sub, children }: { title: string; sub?: ReactNode; children?: ReactNode }) => (
  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
    <div className="min-w-0"><h1 className="text-lg font-semibold leading-7 text-ink">{title}</h1>{sub && <p className="text-xs text-ink-gray">{sub}</p>}</div>
    <div className="flex flex-wrap items-center gap-2">{children}</div>
  </div>
);
export const Panel = ({ title, sub, right, children, className, tour, flush }: { title?: ReactNode; sub?: ReactNode; right?: ReactNode; children?: ReactNode; className?: string; tour?: string; flush?: boolean }) => (
  <section className={cx('rounded-lg border border-line bg-surface shadow-card', className)} data-tour={tour}>
    {title && <div className="flex items-center justify-between gap-3 px-5 pb-1 pt-4"><div className="min-w-0"><h2 className="text-base font-semibold text-ink">{title}</h2>{sub && <p className="text-xs text-ink-gray">{sub}</p>}</div>{right}</div>}
    {children && <div className={flush ? '' : 'px-5 pb-5 pt-3'}>{children}</div>}
  </section>
);
