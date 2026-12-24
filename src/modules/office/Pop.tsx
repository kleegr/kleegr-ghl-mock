/** A small window under a button: a menu with words and icons, or anything else. Also the window in the middle with everything behind it dimmed. */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '@/utils';

export function Pop({ button, label, className, width = 220, children, id }: { button: (open: boolean) => ReactNode; label: string; className?: string | ((open: boolean) => string); width?: number; children: (close: () => void) => ReactNode; id?: string }) {
  const [open, setOpen] = useState(false), b = useRef<HTMLButtonElement>(null), box = useRef<HTMLDivElement>(null), [at, setAt] = useState<{ x: number; y: number; max: number } | null>(null), close = () => { setOpen(false); setAt(null); };
  useLayoutEffect(() => { if (!open || !b.current || !box.current) return; const r = b.current.getBoundingClientRect(), h = box.current.scrollHeight, up = r.bottom + h + 12 > innerHeight && r.top > innerHeight - r.bottom, x = r.left + width > innerWidth - 8 ? r.right - width : r.left; setAt({ x: Math.max(8, Math.min(x, innerWidth - width - 8)), y: up ? Math.max(8, r.top - h - 6) : r.bottom + 6, max: up ? r.top - 16 : innerHeight - r.bottom - 16 }); }, [open, width]);
  useEffect(() => { if (!open) return; const f = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }; addEventListener('keydown', f, true); return () => removeEventListener('keydown', f, true); }, [open]);
  return (
    <>
      <button ref={b} type="button" data-id={id} aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} onClick={(e) => { e.stopPropagation(); setOpen(!open); }} className={typeof className === 'function' ? className(open) : className}>{button(open)}</button>
      {open && createPortal(<div className="fixed inset-0 z-[55]" onClick={(e) => { e.stopPropagation(); close(); }}><div ref={box} onClick={(e) => e.stopPropagation()} style={{ width, left: at?.x ?? 0, top: at?.y ?? 0, maxHeight: at?.max, visibility: at ? 'visible' : 'hidden' }} className="absolute overflow-y-auto rounded-xl border border-gray-200 bg-white text-gray-900 shadow-[0_16px_40px_rgba(15,23,42,.18)]">{children(close)}</div></div>, document.body)}
    </>
  );
}

export function Line({ I, color, title, text, run, bad, on }: { I?: React.ElementType; color?: string; title: ReactNode; text?: string; run: () => void; bad?: boolean; on?: boolean }) {
  return <button type="button" role="menuitem" onClick={run} className={cx('flex w-full items-center gap-2.5 px-3 text-left hover:bg-gray-50', text ? 'py-2' : 'min-h-[36px] py-1.5', on && 'bg-[#DBEAFE]/60')}>{I && (text ? <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ background: `${color ?? '#2563EB'}1A`, color: color ?? '#2563EB' }}><I size={16} /></span> : <I size={15} className="shrink-0" style={{ color: color ?? (bad ? '#DC2626' : '#64748b') }} />)}<span className="min-w-0 flex-1"><span className={cx('block truncate text-[13px]', text ? 'font-semibold' : 'font-medium', bad ? 'text-red-600' : 'text-gray-800')}>{title}</span>{text && <span className="block text-[11.5px] text-gray-500">{text}</span>}</span></button>;
}

export function Switch({ on, set, label, color = '#2563EB' }: { on: boolean; set: (v: boolean) => void; label: string; color?: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)} className="relative h-5 w-9 shrink-0 rounded-full transition-colors" style={{ background: on ? color : '#d1d5db' }}><span className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all" style={{ left: on ? 18 : 2 }} /></button>;
}

/** A window in the middle of the page it belongs to (the page's outer box is `relative`), as the task and ticket apps open theirs: the menu and the bar on top stay as they are. */
export function Middle({ onClose, children, width, height, label, tour, left }: { onClose: () => void; children: ReactNode; width: number; height?: string; label: string; tour?: string; left?: boolean }) {
  useEffect(() => { const f = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [onClose]);
  return (<div className={cx('absolute inset-0 z-[29] grid items-center', left ? 'justify-items-start pl-3' : 'justify-items-center')} role="dialog" aria-modal="true" aria-label={label} data-tour={tour}><div className="absolute inset-0 bg-[#0f172a]/45 backdrop-blur-[3px]" onClick={onClose} /><div style={{ width, height }} className="animate-pop relative flex max-h-[94%] max-w-[96%] flex-col overflow-hidden rounded-2xl bg-white text-gray-900 shadow-pop">{children}</div></div>);
}
