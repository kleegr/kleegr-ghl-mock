/** The menu at the end of a visit on the empty canvas: only the parts he asked for, by their names. Everything else sleeps behind "More". */
import { useLocation } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { bare, canvas } from '@/canvas/state';
import { cx } from '@/utils';
import { useHisMenu } from '@/parts/his';
import { useAccount } from './useMenu';
import { useGo } from './useGo';

export function HisMenu() {
  const { name } = useAccount(), { lines } = useHisMenu(), go = useGo(), { pathname } = useLocation(), here = bare(pathname);
  const rows = lines.map((p) => ({ path: p.path, label: p.label === 'Workflows' ? 'Automations' : p.label.split(' & ')[0], Icon: p.icon ?? LayoutGrid }));
  const row = 'cv-line flex h-11 w-full items-center gap-2 rounded-lg px-2 text-left text-[16px] tracking-[-.02em] text-ink-strong';
  return (
    <aside aria-label="Sidebar" data-tour="sidebar.nav" className="flex h-full w-[172px] shrink-0 flex-col bg-sidebar px-2 pb-3">
      <span className="mb-1 flex min-h-14 shrink-0 items-center px-2.5 text-[16px] font-semibold leading-5 text-ink-strong">{name}</span>
      <nav aria-label="Main navigation" className="flex-1 space-y-1">{rows.map((x) => <button key={x.path} onClick={() => go(x.path)} aria-current={bare(x.path) === here ? 'page' : undefined} className={cx(row, bare(x.path) === here && 'bg-surface font-semibold text-ink shadow-xs')}><x.Icon size={18} strokeWidth={1.6} className="shrink-0" /><span className="truncate">{x.label}</span></button>)}</nav>
      <button onClick={() => canvas.more()} className={cx(row, 'text-ink-gray')}><LayoutGrid size={18} strokeWidth={1.6} />More</button>
    </aside>);
}
