/** The menu at the end of a visit on the empty canvas: only the parts he asked for, by their names. Everything else sleeps behind "More". */
import { useLocation } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { bare, useCanvas } from '@/canvas/state';
import { cx } from '@/utils';
import { findPlace } from './nav';
import { useAccount, useMenu } from './useMenu';
import { useGo } from './useGo';

export function HisMenu({ paths }: { paths: string[] }) {
  const { name } = useAccount(), { all, settings } = useMenu(), go = useGo(), { pathname } = useLocation(), here = bare(pathname);
  const rows = paths.map((path) => { const g = findPlace(path, null, [...all, settings]); return { path, label: (g?.page?.label ?? g?.group.label ?? '').split(' & ')[0], Icon: g?.page?.icon ?? g?.group.icon ?? LayoutGrid }; }).filter((x, i, l) => x.label && l.findIndex((y) => y.label === x.label) === i);
  const row = 'flex h-11 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[15px] text-ink-strong';
  return (
    <aside aria-label="Sidebar" data-tour="sidebar.nav" className="flex h-full w-[188px] shrink-0 flex-col bg-sidebar px-2.5 pb-3">
      <span className="flex h-14 shrink-0 items-center truncate px-2.5 text-13 font-semibold text-ink-strong">{name}</span>
      <nav aria-label="Main navigation" className="flex-1 space-y-1">{rows.map((x) => <button key={x.path} onClick={() => go(x.path)} aria-current={x.path === here ? 'page' : undefined} className={cx(row, x.path === here && 'bg-surface font-semibold text-ink shadow-xs')}><x.Icon size={18} strokeWidth={1.6} className="shrink-0" /><span className="truncate">{x.label}</span></button>)}</nav>
      <button onClick={() => useCanvas.setState({ mine: null })} className={cx(row, 'text-ink-gray')}><LayoutGrid size={18} strokeWidth={1.6} />More</button>
    </aside>);
}
