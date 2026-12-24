import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cx } from '@/utils';

/** A page with its own list of parts at the left, as Services & staff and the settings have it. */
export function Side({ groups, active, onPick, children }: { groups: { name: string; items: { id: string; label: string; icon: LucideIcon }[] }[]; active: string; onPick: (id: string) => void; children: ReactNode }) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-surface-sunken md:flex-row">
      <nav className="no-bar flex shrink-0 gap-1 overflow-x-auto border-b border-line bg-surface p-3 md:w-[208px] md:flex-col md:border-b-0 md:border-r">
        {groups.map((g) => <div key={g.name} className="flex gap-1 md:mb-3 md:flex-col"><p className="hidden px-2 pb-1 pt-2 text-xs font-semibold uppercase text-ink-muted md:block">{g.name}</p>{g.items.map((x) => <button key={x.id} type="button" aria-current={x.id === active} data-tour={`field.side.${x.id}`} onClick={() => onPick(x.id)} className={cx('flex h-9 items-center gap-2.5 whitespace-nowrap rounded-md px-2 text-left text-sm', x.id === active ? 'font-medium text-brand' : 'text-ink-strong hover:bg-surface-sunken')}><x.icon size={16} />{x.label}</button>)}</div>)}
      </nav>
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 md:p-6">{children}</div>
    </div>
  );
}
