/** The window that comes in from the right, over the page: a new record, one record, a new association. The page behind it goes dark, as in the real one. */
import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { out } from '@/canvas/home';
import { cx } from '@/utils';

export function SideWindow({ title, onClose, foot, rail, more, children, wide, tour, id }: { title: string; onClose: () => void; foot?: ReactNode; /** A strip of signs at the right edge. */ rail?: ReactNode; more?: ReactNode; children: ReactNode; wide?: number; tour?: string; id?: string }) {
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return out(
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title} data-tour={tour} data-id={id}>
      <button type="button" aria-label="Close the window" tabIndex={-1} onClick={onClose} className="absolute inset-0 cursor-default bg-ink/60" />
      <div className="animate-column relative flex h-full max-w-full flex-col bg-surface shadow-pop" style={{ width: wide ?? 500 }}>
        <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-line pl-4 pr-2.5"><h2 className="min-w-0 flex-1 truncate text-base font-semibold text-ink">{title}</h2>{more}<button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><X size={18} /></button></header>
        <div className="flex min-h-0 flex-1"><div className={cx('flex min-w-0 flex-1 flex-col', !!rail && 'border-r border-line')}><div className="min-h-0 flex-1 overflow-y-auto">{children}</div>{foot && <footer className="flex shrink-0 items-center justify-end gap-3 border-t border-line px-5 py-2.5">{foot}</footer>}</div>{rail && <nav aria-label="Parts of this record" className="flex w-[58px] shrink-0 flex-col items-center gap-5 pt-6">{rail}</nav>}</div>
      </div>
    </div>);
}
