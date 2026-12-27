import React, { useEffect, useRef } from 'react';
import { out } from '@/canvas/home';
import { X, CheckCircle2, Info } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { one } from '@/one';
import { Wrote } from '@/channels/Notice';

/* ---------------- Modal ---------------- */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  top,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  /** Over every other window. */ top?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const widths = { sm: 'max-w-[420px]', md: 'max-w-[560px]', lg: 'max-w-[760px]' };
  return out(
    <div className={cx('fixed inset-0 flex items-end justify-center sm:items-center', top ? 'z-[90]' : 'z-50')} role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink/60" onClick={onClose} />
      <div className={cx('animate-pop relative z-10 flex max-h-[92%] w-full flex-col rounded-t-xl bg-surface shadow-pop sm:mx-4 sm:rounded-xl', widths[size])}>
        <div className="flex shrink-0 items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-ink" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex shrink-0 justify-end gap-3 border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>);
}

/* ---------------- Toaster ---------------- */
/** The one page (src/one.ts): what his own press did, in one line in the free middle of the top bar, over nothing he could press. What the light does it says itself, and what comes by itself doesn't come here. */
let pressed = -1e9;
if (one && typeof window !== 'undefined') for (const k of ['pointerdown', 'keydown'] as const) window.addEventListener?.(k, (e) => { if (e.isTrusted !== false && (e.target as Element | null)?.closest?.('[data-stage]')) pressed = Date.now(); }, true);
function Told() {
  const t = useStore((s) => [...s.toasts].reverse().find((x) => !x.wrote)), his = useRef(new Map<number, boolean>()); if (!t) return null; if (!his.current.has(t.id)) his.current.set(t.id, Date.now() - pressed < 2500); if (!his.current.get(t.id)) return null;
  const Icon = t.variant === 'success' ? CheckCircle2 : Info;
  return out(<div data-told role="status" className="pointer-events-none fixed right-[272px] top-2 z-[60]"><p key={t.id} className="animate-in flex h-9 max-w-[400px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm text-ink shadow-pop"><Icon size={16} className={cx('shrink-0', t.variant === 'success' ? 'text-[#12b76a]' : 'text-brand')} /><b className="shrink-0 font-semibold">{t.title}</b>{t.description && <span className="min-w-0 truncate text-ink-muted">{t.description}</span>}</p></div>);
}
/** Somebody wrote: inside the show's screen channels/Notice.tsx has it at the foot; where there's no such screen it stands here. */
function Wrotes() { const t = useStore((s) => s.toasts.find((x) => x.wrote)); return t?.wrote && !document.querySelector?.('.sy-layer') ? out(<div data-told className="pointer-events-none fixed right-4 top-16 z-[60] w-[340px] max-w-[92%]"><Wrote id={t.id} {...t.wrote} /></div>) : null; }
export function Toaster() { return one ? <><Told /><Wrotes /></> : <Toasts />; }
function Toasts() {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);
  const icon = { default: Info, success: CheckCircle2, info: Info };
  return out(
    <div data-toasts className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[340px] max-w-[92%] flex-col gap-2">
      {toasts.map((t) => {
        const Icon = icon[t.variant]; if (t.wrote) return <Wrote key={t.id} id={t.id} {...t.wrote} />;
        return (
          <div key={t.id} className="animate-in pointer-events-auto flex items-start gap-3 rounded-lg border border-line bg-surface p-4 shadow-pop">
            <Icon size={18} className={cx('mt-0.5 shrink-0', t.variant === 'success' ? 'text-[#12b76a]' : 'text-brand')} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">{t.title}</p>
              {t.description && <p className="mt-0.5 text-[13px] leading-[18px] text-ink-muted">{t.description}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} className="text-ink-subtle hover:text-ink" aria-label="Dismiss">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>);
}
