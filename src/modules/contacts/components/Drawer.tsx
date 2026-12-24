import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cx } from '@/utils';

/** Comes in from the right, over the page: head 48 high, the form, and the buttons at the foot. */
export function Drawer({ open, onClose, title, subtitle, width = 'md', footer, children, bodyTour }: {
  open: boolean; onClose: () => void; title: string; subtitle?: string; width?: 'md' | 'lg'; footer?: ReactNode; children: ReactNode; bodyTour?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-ink/20" onClick={onClose} />
      <div className={cx('animate-side relative z-10 flex h-full w-full flex-col bg-surface shadow-pop', width === 'md' ? 'max-w-[420px]' : 'max-w-[560px]')}>
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
          <h2 className="min-w-0 truncate text-sm font-semibold text-ink">{title}{subtitle && <span className="ml-2 font-normal text-ink-gray">{subtitle}</span>}</h2>
          <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><X size={17} /></button>
        </header>
        <div data-tour={bodyTour} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{children}</div>
        {footer && <footer className="flex h-14 shrink-0 items-center justify-end gap-2 border-t border-line px-4">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

export function Field({ label, hint, need, children }: { label: string; hint?: string; need?: boolean; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-ink-strong">
      {label}{need && <span className="text-bad"> *</span>}
      <span className="mt-1 block font-normal">{children}</span>
      {hint && <span className="mt-1 block text-13 font-normal text-ink-gray">{hint}</span>}
    </label>
  );
}

export const INPUT_CLS = 'field h-9';
