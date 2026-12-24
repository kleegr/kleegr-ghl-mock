/** A window in the middle, over a dark blurred page. */
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, X } from 'lucide-react';
import { cx } from '@/utils';

export function Window({ title, line, side, width = 'max-w-[1000px]', tour, footer, onClose, children }: { title: string; line?: string; side?: ReactNode; width?: string; tour?: string; footer?: ReactNode; onClose: () => void; children: ReactNode }) {
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [onClose]);
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-[#101828]/70 backdrop-blur-[4px]" onClick={onClose} />
      <div data-tour={tour} className={cx('animate-pop relative flex h-fit max-h-full w-full flex-col overflow-hidden bg-surface shadow-pop sm:rounded-lg', width)}>
        <header className="mx-4 flex shrink-0 items-start gap-3 border-b border-line pb-6 pt-5">
          <div className="min-w-0 flex-1"><h2 className="truncate text-15 font-semibold text-ink">{title}</h2>{line && <p className="text-sm text-ink-gray">{line}</p>}</div>
          {side}
          <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 shrink-0 place-items-center rounded text-ink hover:bg-surface-sunken"><X size={19} /></button>
        </header>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        {footer && <footer className="mx-4 flex shrink-0 items-center gap-2 border-t border-line py-4 sm:py-7">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

export function Box({ label, need, wide, children }: { label: string; need?: boolean; wide?: boolean; children: ReactNode }) {
  return <label className={cx('block text-sm font-medium text-ink', wide && 'sm:col-span-2')}>{label}{need && <span className="text-bad"> *</span>}<span className="mt-1 block font-normal">{children}</span></label>;
}
export const BIG = 'field !h-10 !rounded-md !px-3 !text-base font-normal';

/** A big field to choose from. */
export function Pick({ label, value, options, onPick, empty }: { label: string; value: string; options: [string, string][]; onPick: (v: string) => void; empty?: string }) {
  return (
    <span className="relative block">
      <select aria-label={label} value={value} onChange={(e) => onPick(e.target.value)} className={cx(BIG, 'cursor-pointer appearance-none truncate !pr-9 !text-15', !value && '!text-ink-gray')}>{empty !== undefined && <option value="">{empty}</option>}{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      <ChevronDown size={18} strokeWidth={1.6} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-gray" />
    </span>
  );
}
