/** The frame for writing a bill, a price or a paper: the whole page, "Back" at the left, the name in the middle, Save and Send at the right. */
import { useEffect, type ReactNode } from 'react';
import { ChevronLeft, Pencil } from 'lucide-react';
import { useShell } from '@/components/shell/useShell';
import { cx } from '@/utils';

export function Writing({ 'data-tour': tour, label, name, empty, onName, onBack, buttons, left, right, wide }: { 'data-tour': string; label: string; name: string; /** what stands there as long as it has no name */ empty: string; onName: (v: string) => void; onBack: () => void; buttons: ReactNode; left: ReactNode; right: ReactNode; /** more room for the paper */ wide?: boolean }) {
  useEffect(() => { useShell.getState().setFull(true); return () => useShell.getState().setFull(false); }, []);
  return (
    <div data-tour={tour} className="flex h-full min-h-0 flex-col bg-surface">
      <div className="z-20 grid min-h-[60px] shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-line bg-surface px-4 md:px-6">
        <button type="button" onClick={onBack} className="flex h-9 items-center gap-1.5 rounded-md pr-2 text-sm font-medium text-ink hover:bg-surface-sunken"><ChevronLeft size={22} />Back</button>
        <label className="mx-auto flex h-9 w-full max-w-[280px] items-center gap-2.5 rounded-lg border border-line px-3 focus-within:border-brand"><Pencil size={15} className="shrink-0 text-ink-strong" /><input aria-label={label} maxLength={100} value={name} onChange={(e) => onName(e.target.value)} placeholder={empty} className="min-w-0 flex-1 bg-transparent text-center text-sm font-medium text-ink outline-none placeholder:text-ink" /><span className="hidden shrink-0 text-13 text-ink-gray md:inline">{name.length} / 100</span></label>
        <div className="flex items-center gap-3">{buttons}</div>
      </div>
      <div className={cx('no-bar min-h-0 flex-1 overflow-y-auto lg:grid lg:overflow-hidden', wide ? 'lg:grid-cols-2' : 'lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)]')}>
        <div className="space-y-8 p-4 md:p-6 lg:min-h-0 lg:overflow-y-auto">{left}</div>
        <div className="border-line bg-surface-sunken p-4 md:p-6 lg:min-h-0 lg:overflow-y-auto lg:border-l">{right}</div>
      </div>
    </div>
  );
}
export const Part = ({ title, line, children }: { title: string; line: string; children: ReactNode }) => <section><h2 className="text-base font-semibold text-ink">{title}</h2><p className="mb-4 mt-0.5 text-sm text-ink-muted">{line}</p>{children}</section>;
