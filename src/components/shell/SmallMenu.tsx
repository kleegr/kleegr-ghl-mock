/** The menu of the small, clean Kleegr (agents/small.ts): only what he needs, in letters one reads standing in front of it. */
import { useLocation } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { small, useSmall } from '@/agents/small';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import type { NavPage } from './nav';
import { useAccount, useMenu } from './useMenu';
import { useGo } from './useGo';
import { icon } from '@/parts/icons';

const bare = (p: string) => p.split(/[?#]/)[0].replace(/\/$/, '') || '/';
export function SmallMenu() {
  const { name } = useAccount(), { all, groups, name: named } = useMenu(), lines = useSmall((s) => s.lines) ?? [], fresh = useSmall((s) => s.fresh), lists = useStore((s) => s.lists), go = useGo(), { pathname } = useLocation(), here = bare(pathname), pages = all.flatMap((g) => g.pages.flatMap((p) => [p, ...(p.children ?? [])]));
  const of = (path: string): NavPage | undefined => { const g = groups.find((x) => x.path === path); if (g) return { label: g.label, path, icon: g.icon }; const l = lists.find((x) => path === `/lists/${x.id}`); if (l) return { label: l.many, path, icon: icon(l.icon) }; return pages.find((p) => p.path === path) ?? pages.find((p) => bare(p.path) === bare(path)); };
  const rows = lines.flatMap((path) => { const p = of(path); return p ? [{ path, label: path === '/' ? 'Dashboard' : named(p), Icon: p.icon ?? LayoutGrid }] : []; });
  const row = 'flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[16px] leading-5 tracking-[-.02em] text-ink-strong';
  return (
    <aside aria-label="Sidebar" data-tour="sidebar.nav" className="flex h-full w-[184px] shrink-0 flex-col bg-sidebar px-2 pb-3">
      <span className="mb-1 flex min-h-14 shrink-0 items-center px-2.5 pt-1 text-[17px] font-semibold leading-5 text-ink-strong">{name}</span>
      <nav aria-label="Main navigation" className="min-h-0 flex-1 space-y-1 overflow-y-auto">{rows.map((x) => <button key={x.path} onClick={() => go(x.path)} data-fresh={fresh === x.path || undefined} aria-current={bare(x.path) === here ? 'page' : undefined} className={cx(row, 'q-comes', bare(x.path) === here && 'bg-surface font-semibold text-ink shadow-xs')}><x.Icon size={19} strokeWidth={1.7} className="shrink-0" /><span>{x.label}</span></button>)}</nav>
      <button onClick={() => small.whole(true)} className={cx(row, 'text-ink-gray')}><LayoutGrid size={19} strokeWidth={1.7} className="shrink-0" />All of Kleegr</button>
    </aside>);
}
/** He looked at all of it: back to his own few. */
export function BackToMine() { const on = useSmall((s) => !!s.lines && s.whole); return on ? <button onClick={() => small.whole(false)} className="mb-1 flex h-9 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#6d3df5] text-[14px] font-semibold text-white">Back to mine</button> : null; }
