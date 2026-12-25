/**
 * His Kleegr at the end: only what he built stands in the menu, in his words, and it walks in one line after the other.
 * Everything else sleeps under "More"; whatever he opens there, or asks the assistant for, comes in as one more line and stays.
 */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { comesIn, homeOf, useHisMenu } from '@/parts/his';
import { cx } from '@/utils';
import { SecondColumn } from './Sidebar';
import { findPlace } from './nav';
import { useGo } from './useGo';
import { useAccount, useMenu } from './useMenu';
import { useShell } from './useShell';

const STEP = 620, FIRST = 500;
export function HisMenu() {
  const { lines } = useHisMenu(), { all } = useMenu(), { name } = useAccount(), { pathname, search } = useLocation(), go = useGo(), { column, setColumn, page } = useShell();
  const here = homeOf(pathname + search, all), place = findPlace(pathname, page?.active ?? null, all), start = useRef({ at: Date.now(), n: lines.length }), has = lines.some((p) => p.path === here || p.path.split('?')[0] === here.split('?')[0]);
  // he asked for something that slept: it's his from now on
  useEffect(() => { if (here === '/' || here.startsWith('/settings') || has || !all.some((g) => g.path === here || g.pages.some((p) => p.path === here))) return; const t = setTimeout(() => comesIn(here), 400); return () => clearTimeout(t); }, [here]); // eslint-disable-line react-hooks/exhaustive-deps
  const on = (path: string) => !column && (path === here || (place?.page?.path === path));
  return (
    <aside aria-label="Sidebar" data-tour="sidebar.nav" data-his className="relative z-40 flex h-full w-[232px] shrink-0 flex-col bg-sidebar">
      <style>{'@keyframes his-in{0%{max-height:0;opacity:0;transform:translateX(-18px)}45%{max-height:52px;opacity:0;transform:translateX(-18px)}100%{max-height:52px;opacity:1;transform:none}}'}</style>
      {column && <button aria-label="Close menu" tabIndex={-1} onClick={() => setColumn(null)} className="fixed inset-0 z-30 cursor-default" />}
      <div className="flex h-[68px] shrink-0 items-center px-5" data-tour="topbar.accountSwitcher"><span className="truncate text-lg font-semibold tracking-tight text-ink" title={name}>{name}</span></div>
      <nav aria-label="Main navigation" className="no-bar min-h-0 flex-1 overflow-y-auto px-3">
        {lines.map((p, i) => { const I = p.icon ?? LayoutGrid; return (
          <div key={p.path} style={{ animation: `his-in .62s ease-out ${i < start.current.n && Date.now() - start.current.at < 1000 ? FIRST + i * STEP : 0}ms both` }}>
            <button onClick={() => go(p.path)} data-tour={p.tour} aria-current={on(p.path) ? 'page' : undefined} className={cx('mb-1 flex h-12 w-full items-center gap-3 rounded-[10px] border px-3 text-left text-lg', on(p.path) ? 'border-line bg-surface font-semibold text-ink' : 'border-transparent font-medium text-ink-strong')}><I size={21} strokeWidth={1.8} className="shrink-0" /><span className="min-w-0 flex-1 truncate">{p.label}</span></button>
          </div>); })}
      </nav>
      <button onClick={() => setColumn(column === 'all' ? null : 'all')} aria-expanded={column === 'all'} className="mx-3 mb-4 flex h-12 shrink-0 items-center gap-3 rounded-[10px] px-3 text-left text-base font-medium text-ink-gray"><LayoutGrid size={20} strokeWidth={1.6} className="shrink-0" />More</button>
      {column && <SecondColumn key="all" title="More" groups={all.filter((g) => g.path !== '/')} all onGo={go} onClose={() => setColumn(null)} isOn={(p) => on(p.path)} />}
    </aside>
  );
}
